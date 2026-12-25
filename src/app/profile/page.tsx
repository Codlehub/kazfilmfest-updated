// src/app/profile/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { withoutUnpaidQr } from '@/lib/tickets'
import { ProfileClient } from './ProfileClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('Личный кабинет', 'Ваши заявки, билеты, избранные фестивали и уведомления.')

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/auth/login')

  const userId = (session.user as any).id

  const [user, applications, favorites, tickets, notifications] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, include: { creatorProfile: true } }).catch(() => null),
    prisma.application.findMany({
      where: { userId },
      include: { festival: { select: { name: true, city: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }).catch(() => []),
    prisma.favorite.findMany({
      where: { userId },
      include: { festival: { select: { name: true, city: true, slug: true, month: true, type: true } } },
    }).catch(() => []),
    prisma.ticket.findMany({
      where: { userId },
      include: { festival: { select: { name: true, city: true, startDate: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    }).catch(() => []),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }).catch(() => []),
  ])

  return (
    <ProfileClient
      user={user}
      applications={applications}
      favorites={favorites}
      tickets={tickets.map(withoutUnpaidQr)}
      notifications={notifications}
    />
  )
}
