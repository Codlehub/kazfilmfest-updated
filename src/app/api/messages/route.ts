// src/app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/messages — список всех переписок текущего пользователя
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = (session.user as any).id

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ senderId: userId }, { creatorId: userId }] },
    include: {
      creator: { select: { id: true, name: true, city: true } },
      sender: { select: { id: true, name: true, city: true } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json({ conversations })
}

// POST /api/messages — отправить сообщение
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = (session.user as any).id

  const { creatorId, text } = await req.json()
  if (!creatorId || !text?.trim()) {
    return NextResponse.json({ error: 'creatorId и text обязательны' }, { status: 400 })
  }
  if (creatorId === userId) {
    return NextResponse.json({ error: 'Нельзя написать самому себе' }, { status: 400 })
  }

  // Найти или создать переписку
  let conversation = await prisma.conversation.findUnique({
    where: { creatorId_senderId: { creatorId, senderId: userId } },
  })
  if (!conversation) {
    // Проверяем обратную сторону
    conversation = await prisma.conversation.findUnique({
      where: { creatorId_senderId: { creatorId: userId, senderId: creatorId } },
    })
  }
  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { creatorId, senderId: userId },
    })
  }

  const message = await prisma.message.create({
    data: { conversationId: conversation.id, senderId: userId, text: text.trim() },
    include: { sender: { select: { id: true, name: true } } },
  })

  // Уведомление получателю
  const recipientId = conversation.creatorId === userId ? conversation.senderId : conversation.creatorId
  const senderName = (session.user as any).name || 'Пользователь'
  await prisma.notification.create({
    data: {
      userId: recipientId,
      type: 'SYSTEM',
      title: 'Новое сообщение',
      message: `${senderName}: ${text.trim().slice(0, 60)}${text.length > 60 ? '...' : ''}`,
      link: '/my-messages',
    },
  }).catch(() => {})

  return NextResponse.json({ message, conversationId: conversation.id })
}
