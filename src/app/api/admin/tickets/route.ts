import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { sendTicketPaidEmail } from '@/lib/email'

async function checkAdmin() {
  const session = await getServerSession(authOptions)
  return session?.user?.role === 'ADMIN'
}

export async function GET() {
  if (!await checkAdmin())
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: 'desc' },
    take: 300,
    select: {
      id: true, type: true, price: true, status: true, paidAt: true, isUsed: true, createdAt: true,
      user: { select: { name: true, email: true } },
      festival: { select: { name: true } },
    },
  })
  return NextResponse.json(tickets)
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['PENDING', 'PAID', 'CANCELLED']),
})

// Администратор сверяет перевод и подтверждает оплату — тогда покупатель
// получает QR-код для входа
export async function PATCH(req: Request) {
  if (!await checkAdmin())
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const parsed = await parseJson(req, patchSchema)
  if ('error' in parsed) return parsed.error
  const { id, status } = parsed.data

  const ticket = await prisma.ticket.update({
    where: { id },
    data: { status, paidAt: status === 'PAID' ? new Date() : null },
    include: { festival: { select: { name: true } }, user: { select: { email: true } } },
  })

  if (status === 'PAID') {
    await prisma.notification.create({
      data: {
        userId: ticket.userId,
        type: 'SYSTEM',
        title: 'Оплата подтверждена',
        message: `Билет на «${ticket.festival.name}» оплачен. QR-код для входа — в разделе «Мои билеты».`,
        link: '/my-tickets',
      },
    }).catch(() => {})
    await sendTicketPaidEmail(ticket.user.email, { id: ticket.id, festivalName: ticket.festival.name, qrCode: ticket.qrCode })
  }

  return NextResponse.json({ ok: true, status: ticket.status })
}
