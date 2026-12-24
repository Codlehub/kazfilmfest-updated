// src/app/api/applications/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateApplicationId } from '@/lib/utils'
import { parseJson, isOwnStorageUrl } from '@/lib/validation'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'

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
  // ← массив URL из Supabase Storage, чужие ссылки не принимаем
  fileUrls: z.array(z.string().refine(isOwnStorageUrl, 'Файлы нужно загрузить через форму')).max(10).default([]),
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

    // Фестиваль обязателен, чтобы заявка не ушла не туда
    const festivalRecord = await prisma.festival.findUnique({ where: { id: festivalId } })
    if (!festivalRecord) {
      return NextResponse.json({ error: 'Фестиваль не найден' }, { status: 400 })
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
    }

    return NextResponse.json({ id: application.id, status: 'success' })
  } catch (error) {
    console.error('Application error:', error)
    return NextResponse.json({ error: 'Ошибка при создании заявки' }, { status: 500 })
  }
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
