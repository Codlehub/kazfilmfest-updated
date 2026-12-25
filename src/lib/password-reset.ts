// src/lib/password-reset.ts
import { createHmac, timingSafeEqual } from 'crypto'

// Ссылка для сброса пароля без таблицы в базе. Подпись включает хэш текущего
// пароля, поэтому после смены пароля ссылка перестаёт работать: она одноразовая

const TTL_MS = 60 * 60 * 1000

function sign(userId: string, expires: number, passwordHash: string) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET не задан')
  return createHmac('sha256', secret).update(`reset:${userId}:${expires}:${passwordHash}`).digest('base64url')
}

export function createResetToken(user: { id: string; password: string }) {
  const expires = Date.now() + TTL_MS
  return `${user.id}.${expires}.${sign(user.id, expires, user.password)}`
}

// Разбор токена: id пользователя и срок. Подпись проверяет verifyResetToken
export function parseResetToken(token: string) {
  const [userId, expiresRaw, signature] = token.split('.')
  const expires = Number(expiresRaw)
  if (!userId || !signature || !Number.isFinite(expires)) return null
  return { userId, expires, signature }
}

export function verifyResetToken(token: string, user: { id: string; password: string }) {
  const parsed = parseResetToken(token)
  if (!parsed || parsed.userId !== user.id || parsed.expires < Date.now()) return false
  const expected = Buffer.from(sign(user.id, parsed.expires, user.password))
  const given = Buffer.from(parsed.signature)
  return expected.length === given.length && timingSafeEqual(expected, given)
}
