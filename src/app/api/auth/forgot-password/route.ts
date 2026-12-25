// src/app/api/auth/forgot-password/route.ts
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'
import { createResetToken } from '@/lib/password-reset'
import { sendPasswordResetEmail } from '@/lib/email'

const schema = z.object({
  email: z.string().trim().email('Введите корректный email').max(200),
})

export async function POST(req: Request) {
  const byIp = rateLimit(`forgot:${clientIp(req)}`, 5, 60 * 60_000)
  if (!byIp.ok) return tooManyRequests(byIp.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const email = parsed.data.email

  // Не больше 3 писем в час на один адрес, чтобы формой нельзя было засыпать чужой ящик
  const byEmail = rateLimit(`forgot:${email.toLowerCase()}`, 3, 60 * 60_000)
  if (byEmail.ok) {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, password: true } })
    if (user) await sendPasswordResetEmail(user.email, user.name, createResetToken(user))
  }

  // Ответ одинаковый, есть такой аккаунт или нет: так нельзя проверить чужой email
  return NextResponse.json({ ok: true })
}
