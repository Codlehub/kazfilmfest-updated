import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const [users, festivals, applications, tickets] = await Promise.all([
    prisma.user.count(),
    prisma.festival.count(),
    prisma.application.count(),
    prisma.ticket.count(),
  ])
  const recentApplications = await prisma.application.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      festival: { select: { name: true } },
      user: { select: { name: true, email: true } },
    },
  })
  return NextResponse.json({ users, festivals, applications, tickets, recentApplications })
}
