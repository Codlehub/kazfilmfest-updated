import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

// Дата в часовом поясе Астаны (UTC+5), чтобы день в графике совпадал с календарём
function dayKey(date: Date) {
  return new Date(date.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

// Ряд по дням за последние DAYS дней, включая пустые дни
function dailySeries(dates: Date[], since: Date) {
  const counts = new Map<string, number>()
  for (const d of dates) counts.set(dayKey(d), (counts.get(dayKey(d)) || 0) + 1)
  return Array.from({ length: DAYS }, (_, i) => {
    const day = dayKey(new Date(since.getTime() + (i + 1) * DAY_MS))
    return { day, count: counts.get(day) || 0 }
  })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const since = new Date(Date.now() - DAYS * DAY_MS)

  const [
    users, festivals, applications, tickets,
    recentApplications,
    newUsers, newApplications, newTickets,
    usersWithApplication, usersWithTicket,
    applicationsByStatus, applicationsByType, applicationsByFestival,
    ticketsByStatus, revenue,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.festival.count(),
    prisma.application.count(),
    prisma.ticket.count(),
    prisma.application.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        festival: { select: { name: true } },
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.application.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.ticket.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.user.count({ where: { applications: { some: {} } } }),
    prisma.user.count({ where: { tickets: { some: {} } } }),
    prisma.application.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.application.groupBy({ by: ['type'], _count: { _all: true } }),
    prisma.application.groupBy({ by: ['festivalId'], _count: { _all: true }, orderBy: { _count: { festivalId: 'desc' } }, take: 5 }),
    prisma.ticket.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.ticket.aggregate({ where: { status: 'PAID' }, _sum: { price: true } }),
  ])

  const festivalNames = await prisma.festival.findMany({
    where: { id: { in: applicationsByFestival.map(f => f.festivalId) } },
    select: { id: true, name: true },
  })
  const nameOf = new Map(festivalNames.map(f => [f.id, f.name]))
  const count = (rows: { _count: { _all: number } }[], key: string, value: string) =>
    (rows as any[]).find(r => r[key] === value)?._count._all ?? 0

  const ticketsPaid = count(ticketsByStatus, 'status', 'PAID')

  return NextResponse.json({
    users, festivals, applications, tickets, recentApplications,
    analytics: {
      days: DAYS,
      daily: {
        users: dailySeries(newUsers.map(u => u.createdAt), since),
        applications: dailySeries(newApplications.map(a => a.createdAt), since),
        tickets: dailySeries(newTickets.map(t => t.createdAt), since),
      },
      // Доля зарегистрированных, кто дошёл до заявки или билета
      funnel: [
        { key: 'registered', count: users },
        { key: 'applied', count: usersWithApplication },
        { key: 'bookedTicket', count: usersWithTicket },
      ],
      applicationsByStatus: ['PENDING', 'REVIEWING', 'APPROVED', 'REJECTED']
        .map(status => ({ key: status, count: count(applicationsByStatus, 'status', status) })),
      applicationsByType: applicationsByType
        .map(r => ({ key: r.type, count: r._count._all }))
        .sort((a, b) => b.count - a.count),
      topFestivals: applicationsByFestival
        .map(r => ({ key: nameOf.get(r.festivalId) || '—', count: r._count._all })),
      tickets: {
        pending: count(ticketsByStatus, 'status', 'PENDING'),
        paid: ticketsPaid,
        cancelled: count(ticketsByStatus, 'status', 'CANCELLED'),
        revenue: revenue._sum.price ?? 0,
      },
    },
  })
}
