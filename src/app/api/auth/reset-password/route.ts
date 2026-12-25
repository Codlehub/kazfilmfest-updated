// src/app/api/auth/reset-password/route.ts
import { NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'
import { parseResetToken, verifyResetToken } from '@/lib/password-reset'

const schema = z.object({
  token: z.string().min(1).max(500),
  password: z.string().min(8, 'Пароль — минимум 8 символов').max(200),
})

const INVALID = 'Ссылка недействительна или устарела. Запросите новую.'

export async function POST(req: Request) {
  const limit = rateLimit(`reset:${clientIp(req)}`, 10, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { token, password } = parsed.data

  const userId = parseResetToken(token)?.userId
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { id: true, password: true } })
    : null
  if (!user || !verifyResetToken(token, user)) {
    return NextResponse.json({ error: INVALID }, { status: 400 })
  }

  // С новым хэшем подпись ссылки перестаёт сходиться: повторно её не использовать
  await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 12) } })
  return NextResponse.json({ ok: true })
}
