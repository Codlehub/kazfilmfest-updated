import { getServerSession } from 'next-auth'
import { randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const userId = session.user.id

  // Билеты — платёжные записи фестиваля, их нельзя удалить вместе с аккаунтом.
  // Если билеты есть, аккаунт обезличивается: личных данных не остаётся, войти нельзя
  const tickets = await prisma.ticket.count({ where: { userId } })

  if (tickets === 0) {
    await prisma.$transaction([
      prisma.accreditation.deleteMany({ where: { userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ])
    return NextResponse.json({ ok: true, mode: 'deleted' })
  }

  const unusablePassword = await bcrypt.hash(randomBytes(32).toString('base64url'), 10)
  await prisma.$transaction([
    prisma.accreditation.deleteMany({ where: { userId } }),
    prisma.creatorProfile.deleteMany({ where: { userId } }),
    prisma.favorite.deleteMany({ where: { userId } }),
    prisma.notification.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        name: 'Удалённый пользователь',
        email: `deleted-${userId}@deleted.invalid`,
        password: unusablePassword,
        avatar: null,
        bio: null,
        city: null,
        role: 'USER',
        privacyShowInCreators: false,
        privacyShowPortfolio: false,
        privacyWhoCanMessage: 'NOBODY',
      },
    }),
  ])
  return NextResponse.json({ ok: true, mode: 'anonymized' })
}
