import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const { currentPassword, newPassword } = await req.json()
  const userId = (session.user as any).id

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user?.password)
    return NextResponse.json({ error: 'Аккаунт без пароля (OAuth)' }, { status: 400 })

  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid)
    return NextResponse.json({ error: 'Неверный текущий пароль' }, { status: 400 })

  const hashed = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } })
  return NextResponse.json({ ok: true })
}
