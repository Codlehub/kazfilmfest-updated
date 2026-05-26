// src/app/api/festivals/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const city = searchParams.get('city')
  const month = searchParams.get('month')
  const type = searchParams.get('type')

  const where: any = {}
  if (city) where.city = city
  if (month) where.month = parseInt(month)
  if (type) where.type = type

  const festivals = await prisma.festival.findMany({
    where,
    orderBy: { month: 'asc' },
    include: { _count: { select: { applications: true } } },
  })

  return NextResponse.json({ festivals })
}
