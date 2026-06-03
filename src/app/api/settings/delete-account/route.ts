import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const userId = (session.user as any).id

  // Удаляем каскадно (настройте onDelete: Cascade в schema.prisma)
  await prisma.user.delete({ where: { id: userId } })
  return NextResponse.json({ ok: true })
}
