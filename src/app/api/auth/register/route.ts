// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'

const schema = z.object({
  name: z.string().trim().min(1, 'Заполните все поля').max(100),
  email: z.string().trim().email('Некорректный email').max(200),
  password: z.string().min(8, 'Пароль — минимум 8 символов').max(200),
  city: z.string().trim().max(100).nullish(),
  acceptTerms: z.literal(true, { message: 'Примите соглашение и политику конфиденциальности' }),
})

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`register:${clientIp(req)}`, 5, 60 * 60_000)
    if (!limit.ok) return tooManyRequests(limit.retryAfter)

    const parsed = await parseJson(req, schema)
    if ('error' in parsed) return parsed.error
    const { name, email, password, city } = parsed.data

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
        city: city || null,
        role: 'USER',
        termsAcceptedAt: new Date(),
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
