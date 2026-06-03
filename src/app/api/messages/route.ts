import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = (session.user as any).id

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ senderId: userId }, { creatorId: userId }] },
    include: {
      creator: { select: { id: true, name: true, city: true } },
      sender: { select: { id: true, name: true, city: true } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  })
  return NextResponse.json({ conversations })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const userId = (session.user as any).id

  const { creatorId, text, fileUrl, fileName, fileType } = await req.json()

  if (!creatorId || (!text?.trim() && !fileUrl))
    return NextResponse.json({ error: 'Нужен текст или файл' }, { status: 400 })

  if (creatorId === userId)
    return NextResponse.json({ error: 'Нельзя написать самому себе' }, { status: 400 })

  // ✅ Проверяем настройку приватности получателя
  const recipient = await prisma.user.findUnique({
    where: { id: creatorId },
    select: { privacyWhoCanMessage: true },
  })

  if (recipient?.privacyWhoCanMessage === 'NOBODY') {
    return NextResponse.json({ error: 'Этот пользователь отключил сообщения' }, { status: 403 })
  }

  if (recipient?.privacyWhoCanMessage === 'VERIFIED') {
    // Проверяем верифицирован ли отправитель
    const sender = await prisma.user.findUnique({
      where: { id: userId },
      select: { creatorProfile: { select: { id: true } } },
    })
    if (!sender?.creatorProfile) {
      return NextResponse.json({ error: 'Только верифицированные авторы могут писать этому пользователю' }, { status: 403 })
    }
  }

  // Найти или создать переписку
  let conversation = await prisma.conversation.findUnique({
    where: { creatorId_senderId: { creatorId, senderId: userId } },
  })
  if (!conversation) {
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
    data: {
      conversationId: conversation.id,
      senderId: userId,
      text: text?.trim() || null,
      fileUrl: fileUrl || null,
      fileName: fileName || null,
      fileType: fileType || null,
    },
    include: { sender: { select: { id: true, name: true } } },
  })

  const recipientId = conversation.creatorId === userId ? conversation.senderId : conversation.creatorId
  const senderName = (session.user as any).name || 'Пользователь'
  const notifText = fileUrl
    ? `${senderName} прислал файл: ${fileName}`
    : `${senderName}: ${text?.trim().slice(0, 60)}${(text?.length ?? 0) > 60 ? '...' : ''}`

  await prisma.notification.create({
    data: {
      userId: recipientId,
      type: 'SYSTEM',
      title: 'Новое сообщение',
      message: notifText,
      link: '/my-messages',
    },
  }).catch(() => {})

  return NextResponse.json({ message, conversationId: conversation.id })
}
