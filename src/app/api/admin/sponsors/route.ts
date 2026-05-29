import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

async function checkAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any).role === 'ADMIN'
}

export async function GET() {
  if (!await checkAdmin())
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const sponsors = await prisma.sponsorApplication.findMany({
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(sponsors)
}

export async function PATCH(req: Request) {
  if (!await checkAdmin())
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id, status } = await req.json()
  const updated = await prisma.sponsorApplication.update({
    where: { id },
    data: { status }
  })
  return NextResponse.json(updated)
}
