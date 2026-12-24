import { getServerSession } from 'next-auth'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { parseJson } from '@/lib/validation'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'

const schema = z.object({
  email: z.string().trim().email('Введите корректный email').max(200),
  currentPassword: z.string().min(1, 'Введите текущий пароль'),
})

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = session.user.id

  const limit = rateLimit(`password-check:${userId}`, 10, 15 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { email, currentPassword } = parsed.data

  // Email — это логин, поэтому его смену подтверждаем паролем
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } })
  if (!user || !(await bcrypt.compare(currentPassword, user.password)))
    return NextResponse.json({ error: 'Неверный текущий пароль' }, { status: 400 })

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists && exists.id !== userId)
    return NextResponse.json({ error: 'Этот email уже занят' }, { status: 400 })

  await prisma.user.update({ where: { id: userId }, data: { email } })
  return NextResponse.json({ ok: true })
}
