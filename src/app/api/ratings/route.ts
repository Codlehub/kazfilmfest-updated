// src/app/api/ratings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { filmId, score, review } = await req.json()
  const userId = (session.user as any).id
  const rating = await prisma.rating.upsert({
    where: { userId_filmId: { userId, filmId } },
    update: { score, review },
    create: { userId, filmId, score, review },
  })
  return NextResponse.json({ rating })
}
