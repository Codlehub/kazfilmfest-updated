// src/app/api/favorites/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { festivalId } = await req.json()
  const userId = (session.user as any).id
  await prisma.favorite.upsert({
    where: { userId_festivalId: { userId, festivalId } },
    update: {},
    create: { userId, festivalId },
  })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { festivalId } = await req.json()
  const userId = (session.user as any).id
  await prisma.favorite.deleteMany({ where: { userId, festivalId } })
  return NextResponse.json({ ok: true })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ favorites: [] })
  const userId = (session.user as any).id
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: { festival: true },
  })
  return NextResponse.json({ favorites })
}
