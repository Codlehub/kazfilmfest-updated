// src/app/api/applications/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateApplicationId } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await req.json()
    const {
      name, email, festival, filmTitle, filmGenre, filmDuration,
      filmLink, message, type, publication, country, timezone,
      fileUrls,  // ← массив URL из Supabase Storage
    } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Имя и email обязательны' }, { status: 400 })
    }

    // Find festival by name
    let festivalRecord = null
    if (festival) {
      festivalRecord = await prisma.festival.findFirst({
        where: { name: { contains: festival.replace('Евразия', 'Евразия') } }
      }).catch(() => null)
      if (!festivalRecord) {
        festivalRecord = await prisma.festival.findFirst().catch(() => null)
      }
    } else {
      festivalRecord = await prisma.festival.findFirst().catch(() => null)
    }

    if (!festivalRecord) {
      return NextResponse.json({ error: 'Фестиваль не найден' }, { status: 400 })
    }

    const appId = generateApplicationId()
    const application = await prisma.application.create({
      data: {
        id: appId,
        userId: session?.user ? (session.user as any).id : undefined,
        festivalId: festivalRecord.id,
        type: (type as any) || 'AUDIENCE',
        status: 'PENDING',
        name,
        email,
        filmTitle,
        filmGenre,
        filmDuration: filmDuration ? parseInt(filmDuration) : undefined,
        filmLink,
        message,
        metadata: {
          publication,
          country,
          timezone,
          fileUrls: fileUrls || [],  // ← сохраняем URLs файлов
        },
      }
    })

    // Create notification if user is logged in
    if (session?.user) {
      await prisma.notification.create({
        data: {
          userId: (session.user as any).id,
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
