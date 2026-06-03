import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const body = await req.json()
  const userId = (session.user as any).id

  await prisma.user.update({
    where: { id: userId },
    data: {
      notifDeadlines: body.deadlines,
      notifNewFestivals: body.newFestivals,
      notifMessages: body.messages,
      notifApplications: body.applications,
      notifDigest: body.digest,
    },
  })
  return NextResponse.json({ ok: true })
}
