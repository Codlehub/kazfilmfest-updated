// src/app/api/comments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'

// Комментарии публичные, поэтому о пользователе отдаём только имя, без email
const author = { select: { name: true } }

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const streamId = searchParams.get('streamId')
  if (!streamId) return NextResponse.json({ error: 'streamId required' }, { status: 400 })

  const comments = await prisma.comment.findMany({
    where: { streamId },
    include: { user: author },
    orderBy: { createdAt: 'asc' },
    take: 100,
  })
  return NextResponse.json(comments)
}

const schema = z.object({
  streamId: z.string().trim().min(1).max(100),
  text: z.string().trim().min(1, 'streamId and text required').max(1000, 'Комментарий слишком длинный'),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = session.user.id

  const limit = rateLimit(`comment:${userId}`, 10, 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { streamId, text } = parsed.data

  const comment = await prisma.comment.create({
    data: { streamId, text, userId },
    include: { user: author },
  })
  return NextResponse.json(comment)
}
