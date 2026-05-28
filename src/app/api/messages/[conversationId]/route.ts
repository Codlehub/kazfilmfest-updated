// src/app/api/messages/[conversationId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: { conversationId: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = (session.user as any).id

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.conversationId },
    include: {
      creator: { select: { id: true, name: true, city: true } },
      sender: { select: { id: true, name: true, city: true } },
      messages: {
        include: { sender: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!conversation) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  if (conversation.creatorId !== userId && conversation.senderId !== userId) {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
  }

  // Помечаем входящие как прочитанные
  await prisma.message.updateMany({
    where: { conversationId: params.conversationId, senderId: { not: userId }, isRead: false },
    data: { isRead: true },
  })

  return NextResponse.json({ conversation })
}
