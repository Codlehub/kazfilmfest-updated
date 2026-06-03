// src/app/api/creators/profile/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  const body = await req.json()
  const {
    name,
    city,
    bio,
    speciality,
    level,
    needs,
    portfolio,
    lookingFor,
    films,
    userType, // 'creator' | 'sponsor' | 'viewer'
  } = body

  try {
    // Update user base fields
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(name && { name }),
        ...(city !== undefined && { city }),
        ...(bio !== undefined && { bio }),
      },
    })

    // Upsert creator profile
    await prisma.creatorProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        speciality: speciality || 'Кино',
        level: level || 'Новичок',
        needs: needs || [],
        portfolio: portfolio || null,
        lookingFor: lookingFor || null,
        films: films || [],
        userType: userType || 'creator',
      },
      update: {
        ...(speciality !== undefined && { speciality }),
        ...(level !== undefined && { level }),
        ...(needs !== undefined && { needs }),
        ...(portfolio !== undefined && { portfolio }),
        ...(lookingFor !== undefined && { lookingFor }),
        ...(films !== undefined && { films }),
        ...(userType !== undefined && { userType }),
      },
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[PATCH /api/creators/profile]', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { creatorProfile: true },
  })

  if (!user) return NextResponse.json({ error: 'Не найден' }, { status: 404 })

  return NextResponse.json({
    name: user.name,
    city: user.city,
    bio: user.bio,
    avatar: user.avatar,
    speciality: user.creatorProfile?.speciality || '',
    level: user.creatorProfile?.level || 'Новичок',
    needs: user.creatorProfile?.needs || [],
    portfolio: user.creatorProfile?.portfolio || '',
    lookingFor: user.creatorProfile?.lookingFor || '',
    films: (user.creatorProfile as any)?.films || [],
    userType: (user.creatorProfile as any)?.userType || 'creator',
  })
}
