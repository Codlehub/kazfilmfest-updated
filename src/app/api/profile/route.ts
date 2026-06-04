// src/app/api/profile/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { name, city, bio } = await req.json()

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Имя обязательно' }, { status: 400 })
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name.trim(),
        city: city?.trim() || null,
        bio: bio?.trim() || null,
      },
    })

    // Сбрасываем кеш страниц где отображается этот пользователь
    revalidatePath('/creators')
    revalidatePath('/search')
    revalidatePath('/profile')

    return NextResponse.json({ id: user.id, name: user.name, city: user.city, bio: user.bio })
  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json({ error: 'Ошибка сохранения' }, { status: 500 })
  }
}
