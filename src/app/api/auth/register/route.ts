// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, city } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Заполните все поля' }, { status: 400 })
    }

    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) {
      return NextResponse.json({ error: 'Email уже используется' }, { status: 400 })
    }

    const hashed = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        city,
        role: 'USER',
        creatorProfile: {
          create: {
            speciality: 'Кино',
            level: 'Новичок',
            needs: [],
          }
        }
      }
    })

    // Сбрасываем кеш страниц где отображаются пользователи
    revalidatePath('/creators')
    revalidatePath('/search')

    return NextResponse.json({ id: user.id, name: user.name, email: user.email })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Ошибка регистрации' }, { status: 500 })
  }
}
