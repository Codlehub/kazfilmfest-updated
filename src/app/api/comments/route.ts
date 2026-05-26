// src/app/api/comments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const streamId = searchParams.get('streamId')
  if (!streamId) return NextResponse.json({ error: 'streamId required' }, { status: 400 })

  const comments = await prisma.comment.findMany({
    where: { streamId },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return NextResponse.json(comments)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { streamId, text } = await req.json()
  if (!streamId || !text?.trim()) {
    return NextResponse.json({ error: 'streamId and text required' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const comment = await prisma.comment.create({
    data: { streamId, text: text.trim(), userId: user.id },
    include: { user: { select: { name: true, email: true } } },
  })
  return NextResponse.json(comment)
}
