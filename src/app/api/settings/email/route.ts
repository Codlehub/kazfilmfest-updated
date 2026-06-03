import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const { email } = await req.json()
  const userId = (session.user as any).id

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists && exists.id !== userId)
    return NextResponse.json({ error: 'Этот email уже занят' }, { status: 400 })

  await prisma.user.update({ where: { id: userId }, data: { email } })
  return NextResponse.json({ ok: true })
}
