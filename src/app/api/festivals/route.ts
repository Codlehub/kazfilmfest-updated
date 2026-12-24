// src/app/api/festivals/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const city = searchParams.get('city')
  const month = searchParams.get('month')
  const type = searchParams.get('type')
  const slug = searchParams.get('slug')

  const where: any = {}
  if (slug) where.slug = slug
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

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'ADMIN' && role !== 'ORGANIZER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const {
      name, nameKz, description, city, startDate, endDate, deadline,
      genre, type, isOnline, isFeatured, website, lat, lng,
    } = body

    if (!name || !description || !city || !startDate || !genre?.length) {
      return NextResponse.json({ error: 'Заполните обязательные поля' }, { status: 400 })
    }

    // Generate slug from name
    const baseSlug = name
      .toLowerCase()
      .replace(/[а-яё]/g, (c: string) => {
        const map: Record<string, string> = {
          а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',
          к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',
          х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'
        }
        return map[c] || c
      })
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const year = new Date(startDate).getFullYear()
    let slug = `${baseSlug}-${year}`

    // Ensure unique slug
    const existing = await prisma.festival.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${Date.now()}`
    }

    const parsedStart = new Date(startDate)
    const month = parsedStart.getMonth() + 1

    const festival = await prisma.festival.create({
      data: {
        slug,
        name,
        nameKz: nameKz || null,
        description,
        city,
        lat: lat ?? 51.18,
        lng: lng ?? 71.45,
        month,
        startDate: parsedStart,
        endDate: endDate ? new Date(endDate) : null,
        deadline: deadline ? new Date(deadline) : null,
        genre: genre || [],
        type: type || 'NATIONAL',
        isOnline: isOnline ?? false,
        isFeatured: false,
        website: website || null,
        createdById: (session.user as any).id,
      },
    })

    return NextResponse.json({ festival }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
