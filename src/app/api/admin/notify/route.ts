import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { title, message } = await req.json()
  if (!message?.trim()) return NextResponse.json({ error: 'Message required' }, { status: 400 })
  const users = await prisma.user.findMany({ select: { id: true } })
  await prisma.notification.createMany({
    data: users.map(u => ({
      userId: u.id,
      type: 'SYSTEM' as const,
      title: title || 'Системное уведомление',
      message: message.trim(),
    })),
  })
  return NextResponse.json({ sent: users.length })
}
