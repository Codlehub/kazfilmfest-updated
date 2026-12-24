// src/app/api/ratings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'

const schema = z.object({
  filmId: z.string().min(1),
  score: z.number().int().min(1, 'Оценка от 1 до 5').max(5, 'Оценка от 1 до 5'),
  review: z.string().trim().max(2000).nullish(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { filmId, score, review } = parsed.data
  const userId = session.user.id

  const film = await prisma.film.findUnique({ where: { id: filmId }, select: { id: true } })
  if (!film) return NextResponse.json({ error: 'Фильм не найден' }, { status: 404 })

  const rating = await prisma.rating.upsert({
    where: { userId_filmId: { userId, filmId } },
    update: { score, review: review ?? null },
    create: { userId, filmId, score, review: review ?? null },
  })
  return NextResponse.json({ rating })
}
