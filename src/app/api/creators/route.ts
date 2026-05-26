// src/app/api/creators/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const { speciality, level, needs, portfolio, lookingFor } = await req.json()

  const profile = await prisma.creatorProfile.upsert({
    where: { userId },
    update: { speciality, level, needs: needs ? [needs] : [], portfolio, lookingFor },
    create: { userId, speciality, level, needs: needs ? [needs] : [], portfolio, lookingFor },
  })

  return NextResponse.json({ profile })
}
