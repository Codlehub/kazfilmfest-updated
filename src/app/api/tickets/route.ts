// src/app/api/tickets/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import QRCode from 'qrcode'
import { generateTicketId } from '@/lib/utils'

const TICKET_PRICES: Record<string, number> = {
  STANDARD: 3000,
  VIP: 15000,
  PRESS: 0,
  ONLINE: 500,
  INDUSTRY: 8000,
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const { festivalId, type = 'STANDARD' } = await req.json()
  const userId = (session.user as any).id
  const ticketId = generateTicketId()
  const price = TICKET_PRICES[type] || 3000

  const qrData = JSON.stringify({ ticketId, festivalId, userId, type })
  const qrCode = await QRCode.toDataURL(qrData)

  const ticket = await prisma.ticket.create({
    data: { id: ticketId, userId, festivalId, type, price, qrCode },
    include: { festival: { select: { name: true, city: true, startDate: true } } },
  })

  return NextResponse.json({ ticket, qrCode })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ tickets: [] })
  const userId = (session.user as any).id
  const tickets = await prisma.ticket.findMany({
    where: { userId },
    include: { festival: { select: { name: true, city: true, startDate: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ tickets })
}
