import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendApplicationStatusEmail } from '@/lib/email'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const applications = await prisma.application.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      festival: { select: { name: true } },
      user: { select: { name: true, email: true } },
    },
  })

  return NextResponse.json(applications)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id, status } = await req.json()

  const app = await prisma.application.update({
    where: { id },
    data: { status },
    include: { user: true, festival: { select: { name: true } } },
  })

  if (status === 'APPROVED' && app.type === 'PRESS' && app.userId) {
    await prisma.user.update({
      where: { id: app.userId },
      data: { role: 'PRESS' },
    })
  }

  if (app.userId) {
    const labels: Record<string, string> = { APPROVED: 'одобрена', REJECTED: 'отклонена', REVIEWING: 'на рассмотрении' }
    await prisma.notification.create({
      data: {
        userId: app.userId,
        type: 'APPLICATION_UPDATE',
        title: 'Статус заявки изменён',
        message: `Ваша заявка на фестиваль «${app.festival.name}» ${labels[status] || status}.`,
        link: '/profile',
      },
    })
  }

  // Заявителю без аккаунта пишем на адрес из заявки; у аккаунта учитываем настройку уведомлений
  if (!app.user || app.user.notifApplications) {
    await sendApplicationStatusEmail(app.user?.email ?? app.email, { id: app.id, festivalName: app.festival.name, status })
  }

  return NextResponse.json(app)
}
