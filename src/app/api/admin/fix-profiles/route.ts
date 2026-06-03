import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const users = await prisma.user.findMany({
    where: { creatorProfile: { is: null } },
  })
  for (const user of users) {
    await prisma.creatorProfile.create({
      data: {
        userId: user.id,
        speciality: 'Кино',
        level: 'Новичок',
        needs: [],
        userType: 'creator',
      },
    })
  }
  return NextResponse.json({ fixed: users.length })
}
