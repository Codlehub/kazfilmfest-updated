// src/app/api/tickets/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import QRCode from 'qrcode'
import { generateTicketId, isFestivalPast } from '@/lib/utils'
import { parseJson } from '@/lib/validation'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'
import { TICKET_PRICES, ticketQrPayload, withoutUnpaidQr } from '@/lib/tickets'
import { sendTicketBookedEmail, sendTicketPaidEmail } from '@/lib/email'

const schema = z.object({
  festivalId: z.string().min(1, 'Выберите фестиваль'),
  type: z.enum(['STANDARD', 'VIP', 'PRESS', 'ONLINE', 'INDUSTRY']).default('STANDARD'),
  acceptOffer: z.literal(true, { message: 'Примите условия публичной оферты' }),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = session.user.id

  const limit = rateLimit(`ticket:${userId}`, 10, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { festivalId, type } = parsed.data

  // Пресс-билет бесплатный, поэтому только для аккредитованной прессы
  if (type === 'PRESS' && session.user.role !== 'PRESS' && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Пресс-билет доступен только аккредитованной прессе' }, { status: 403 })
  }

  const festival = await prisma.festival.findUnique({ where: { id: festivalId }, select: { id: true, startDate: true, endDate: true } })
  if (!festival) return NextResponse.json({ error: 'Фестиваль не найден' }, { status: 404 })
  if (isFestivalPast(festival)) return NextResponse.json({ error: 'Фестиваль уже прошёл' }, { status: 400 })

  // Платный билет — это бронь: он начнёт действовать, когда администратор
  // подтвердит оплату во вкладке «Билеты» админки
  const ticketId = generateTicketId()
  const price = TICKET_PRICES[type]
  const status = price === 0 ? 'PAID' : 'PENDING'
  const qrCode = await QRCode.toDataURL(ticketQrPayload(ticketId))

  const ticket = await prisma.ticket.create({
    data: {
      id: ticketId, userId, festivalId, type, price, qrCode, status,
      offerAcceptedAt: new Date(),
      paidAt: status === 'PAID' ? new Date() : null,
    },
    include: { festival: { select: { name: true, city: true, startDate: true } } },
  })

  if (session.user.email) {
    const mail = { id: ticket.id, price, festivalName: ticket.festival.name, qrCode }
    await (status === 'PAID' ? sendTicketPaidEmail(session.user.email, mail) : sendTicketBookedEmail(session.user.email, mail))
  }

  return NextResponse.json({ ticket: withoutUnpaidQr(ticket) })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ tickets: [] })
  const userId = session.user.id
  const tickets = await prisma.ticket.findMany({
    where: { userId },
    include: { festival: { select: { name: true, city: true, startDate: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ tickets: tickets.map(withoutUnpaidQr) })
}
