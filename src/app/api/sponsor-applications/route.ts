import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const body = await req.json()
  const { company, name, email, phone, message, tier } = body

  if (!company || !email) {
    return NextResponse.json({ error: 'Заполните обязательные поля' }, { status: 400 })
  }

  // Сохраняем заявку в БД
  await prisma.sponsorApplication.create({
    data: { company, contactName: name, email, phone, message, tier },
  })

  // Создаём уведомление всем администраторам
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } })
  await Promise.all(
    admins.map(admin =>
      prisma.notification.create({
        data: {
          userId: admin.id,
          type: 'SYSTEM',
          title: `Новая спонсорская заявка — ${tier}`,
          message: `Компания: ${company}. Контакт: ${name || '—'}, ${email}${phone ? ', ' + phone : ''}`,
          link: '/admin?tab=sponsors',
        },
      })
    )
  )

  return NextResponse.json({ ok: true })
}

export async function GET() {
  const applications = await prisma.sponsorApplication.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(applications)
}
