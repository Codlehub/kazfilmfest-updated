// src/app/api/events/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Получить все события + статус регистрации текущего пользователя
export async function GET() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const events = await prisma.industryEvent.findMany({
    orderBy: { date: 'asc' },
  })

  // Если залогинен — проверяем на какие события уже записан
  let registeredIds: string[] = []
  if (userId) {
    const regs = await (prisma as any).eventRegistration.findMany({
      where: { userId },
      select: { eventId: true },
    })
    registeredIds = regs.map((r: any) => r.eventId)
  }

  return NextResponse.json({ events, registeredIds })
}

// Записаться на событие
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const { eventId } = await req.json()

  // Проверяем не записан ли уже
  const existing = await (prisma as any).eventRegistration.findUnique({
    where: { eventId_userId: { eventId, userId } },
  })
  if (existing) return NextResponse.json({ error: 'Уже записаны' }, { status: 400 })

  // Проверяем есть ли места
  const event = await prisma.industryEvent.findUnique({ where: { id: eventId } })
  if (!event) return NextResponse.json({ error: 'Событие не найдено' }, { status: 404 })

  const applied = (event as any).applied || 0
  const spots = (event as any).spots || 20
  if (applied >= spots) return NextResponse.json({ error: 'Мест нет' }, { status: 400 })

  // Регистрируем
  await (prisma as any).eventRegistration.create({
    data: { eventId, userId },
  })

  // Увеличиваем счётчик
  await prisma.industryEvent.update({
    where: { id: eventId },
    data: { applied: applied + 1 } as any,
  })

  // Уведомление пользователю
  await prisma.notification.create({
    data: {
      userId,
      type: 'SYSTEM',
      title: 'Регистрация подтверждена',
      message: `Вы успешно записались на «${event.title}»`,
      link: '/industry',
    },
  })

  return NextResponse.json({ ok: true, applied: applied + 1 })
}

// Отменить регистрацию
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const { eventId } = await req.json()

  await (prisma as any).eventRegistration.deleteMany({
    where: { eventId, userId },
  })

  const event = await prisma.industryEvent.findUnique({ where: { id: eventId } })
  const applied = Math.max(0, ((event as any)?.applied || 1) - 1)
  await prisma.industryEvent.update({
    where: { id: eventId },
    data: { applied } as any,
  })

  return NextResponse.json({ ok: true, applied })
}
