// src/app/api/applications/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { acceptsApplications, formatDate, generateApplicationId, isFestivalPast } from '@/lib/utils'
import { parseJson } from '@/lib/validation'
import { isOwnPrivateFile, privatePathFromUrl, storageAdmin, PRIVATE_BUCKET } from '@/lib/storage'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'
import { sendApplicationSubmittedEmail } from '@/lib/email'

const optionalText = (max: number) => z.string().trim().max(max).nullish()

const schema = z.object({
  name: z.string().trim().min(1, 'Имя и email обязательны').max(200),
  email: z.string().trim().email('Некорректный email').max(200),
  festivalId: z.string().min(1, 'Выберите фестиваль'),
  type: z.enum(['DIRECTOR', 'TEAM', 'AUDIENCE', 'ONLINE', 'PRESS', 'SPONSOR', 'CREATOR']).default('AUDIENCE'),
  filmTitle: optionalText(300),
  filmGenre: optionalText(100),
  filmDuration: z.union([z.string(), z.number()]).nullish(),
  filmLink: optionalText(1000),
  message: optionalText(10000),
  publication: optionalText(300),
  country: optionalText(100),
  timezone: optionalText(100),
  // ← ссылки /api/files на файлы, загруженные через форму
  fileUrls: z.array(z.string().max(500)).max(10).default([]),
  acceptPrivacy: z.literal(true, { message: 'Подтвердите согласие на обработку персональных данных' }),
})

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`application:${clientIp(req)}`, 10, 60 * 60_000)
    if (!limit.ok) return tooManyRequests(limit.retryAfter)

    const session = await getServerSession(authOptions)
    const parsed = await parseJson(req, schema)
    if ('error' in parsed) return parsed.error
    const {
      name, email, festivalId, type, filmTitle, filmGenre, filmDuration,
      filmLink, message, publication, country, timezone, fileUrls,
    } = parsed.data

    // Прикрепить можно только свои файлы, загруженные через форму
    const userId = session?.user?.id
    if (fileUrls.length && (!userId || !fileUrls.every(u => isOwnPrivateFile(u, 'applications', userId)))) {
      return NextResponse.json({ error: 'Файлы нужно загрузить через форму' }, { status: 400 })
    }

    // Фестиваль обязателен, чтобы заявка не ушла не туда
    const festivalRecord = await prisma.festival.findUnique({ where: { id: festivalId } })
    if (!festivalRecord) {
      return NextResponse.json({ error: 'Фестиваль не найден' }, { status: 400 })
    }
    if (isFestivalPast(festivalRecord)) {
      return NextResponse.json({ error: 'Фестиваль уже прошёл, заявки не принимаются' }, { status: 400 })
    }
    if (!acceptsApplications(festivalRecord)) {
      return NextResponse.json({ error: `Приём заявок закрыт. Дедлайн был ${formatDate(festivalRecord.deadline!)}` }, { status: 400 })
    }

    const duration = filmDuration ? parseInt(String(filmDuration)) : NaN
    const appId = generateApplicationId()
    const application = await prisma.application.create({
      data: {
        id: appId,
        userId: session?.user?.id,
        festivalId: festivalRecord.id,
        type,
        status: 'PENDING',
        name,
        email,
        filmTitle: filmTitle || null,
        filmGenre: filmGenre || null,
        filmDuration: Number.isFinite(duration) ? duration : undefined,
        filmLink: filmLink || null,
        message: message || null,
        metadata: {
          publication,
          country,
          timezone,
          fileUrls,  // ← сохраняем URLs файлов
          // Согласие на обработку данных и передачу организаторам фестиваля
          privacyAcceptedAt: new Date().toISOString(),
        },
      }
    })

    // Create notification if user is logged in
    if (session?.user) {
      await prisma.notification.create({
        data: {
          userId: session.user.id,
          type: 'APPLICATION_UPDATE',
          title: 'Заявка подана',
          message: `Ваша заявка на ${festivalRecord.name} принята. ID: ${appId}`,
          link: '/profile/applications',
        }
      }).catch(() => {})

      // Письмо уходит на адрес аккаунта, а не на адрес из формы: так форму нельзя
      // использовать для рассылки на чужие ящики
      const account = await prisma.user.findUnique({ where: { id: session.user.id }, select: { email: true, notifApplications: true } })
      if (account?.notifApplications) {
        await sendApplicationSubmittedEmail(account.email, { id: appId, festivalName: festivalRecord.name })
      }
    }

    return NextResponse.json({ id: application.id, status: 'success' })
  } catch (error) {
    console.error('Application error:', error)
    return NextResponse.json({ error: 'Ошибка при создании заявки' }, { status: 500 })
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  addFileUrl: z.string().max(500),
})

// Автор добавляет файл к своей заявке из «Моих заявок»
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = session.user.id

  const parsed = await parseJson(req, patchSchema)
  if ('error' in parsed) return parsed.error
  const { id, addFileUrl } = parsed.data

  if (!isOwnPrivateFile(addFileUrl, 'applications', userId)) {
    return NextResponse.json({ error: 'Файл нужно загрузить через форму' }, { status: 400 })
  }

  const app = await prisma.application.findFirst({ where: { id, userId }, select: { metadata: true } })
  if (!app) return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 })

  const meta = (app.metadata as Record<string, any>) || {}
  const fileUrls: string[] = Array.isArray(meta.fileUrls) ? meta.fileUrls : []
  if (fileUrls.length >= 10) return NextResponse.json({ error: 'Не больше 10 файлов' }, { status: 400 })
  if (!fileUrls.includes(addFileUrl)) fileUrls.push(addFileUrl)

  await prisma.application.update({ where: { id }, data: { metadata: { ...meta, fileUrls } } })
  return NextResponse.json({ ok: true, fileUrls })
}

// Автор отзывает заявку, пока её не начали рассматривать.
// Вместе с заявкой удаляются её файлы и субтитры
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = session.user.id

  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Не указана заявка' }, { status: 400 })

  const app = await prisma.application.findFirst({ where: { id, userId }, select: { status: true, metadata: true } })
  if (!app) return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 })
  if (app.status !== 'PENDING') {
    return NextResponse.json({ error: 'Заявку уже рассматривают, отозвать её нельзя' }, { status: 409 })
  }

  await prisma.application.delete({ where: { id } })

  const meta = (app.metadata as Record<string, any>) || {}
  const paths: string[] = []
  for (const url of Array.isArray(meta.fileUrls) ? meta.fileUrls : []) {
    const path = typeof url === 'string' ? privatePathFromUrl(url) : null
    if (!path) continue
    // Файл мог быть прикреплён и к другой заявке автора
    const stillUsed = await prisma.application.findFirst({
      where: { metadata: { path: ['fileUrls'], array_contains: [url] } },
      select: { id: true },
    })
    if (!stillUsed) paths.push(path)
  }
  for (const key of ['subtitlesRu', 'subtitlesEn', 'subtitlesKk']) {
    const path = typeof meta[key] === 'string' ? privatePathFromUrl(meta[key]) : null
    if (path) paths.push(path)
  }
  if (paths.length) {
    const { error } = await storageAdmin().from(PRIVATE_BUCKET).remove(paths)
    if (error) console.error('[applications] не удалось удалить файлы заявки', id, error.message)
  }

  return NextResponse.json({ ok: true })
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  const userId = (session.user as any).id
  const applications = await prisma.application.findMany({
    where: { userId },
    include: { festival: { select: { name: true, city: true, slug: true } } },
    // metadata включается автоматически через include
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ applications })
}
