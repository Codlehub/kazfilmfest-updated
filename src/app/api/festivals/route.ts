// src/app/api/festivals/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { CITY_COORDS } from '@/lib/festival-options'
import { festivalCreateSchema, revalidateFestivalPages } from '@/lib/festivals'
import { sortFestivals } from '@/lib/utils'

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
    include: { _count: { select: { applications: true } } },
  })

  return NextResponse.json({ festivals: sortFestivals(festivals) })
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { id: userId, role } = session.user
    if (role !== 'ADMIN' && role !== 'ORGANIZER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const parsed = await parseJson(req, festivalCreateSchema)
    if ('error' in parsed) return parsed.error
    const { name, startDate, endDate, deadline, isFeatured, ...rest } = parsed.data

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
    let slug = baseSlug.endsWith(`-${year}`) ? baseSlug : `${baseSlug || 'festival'}-${year}`

    // Ensure unique slug
    const existing = await prisma.festival.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${Date.now()}`
    }

    const start = new Date(startDate)
    const [lat, lng] = CITY_COORDS[rest.city] ?? CITY_COORDS['Астана']

    const festival = await prisma.festival.create({
      data: {
        ...rest,
        name,
        slug,
        lat,
        lng,
        month: start.getUTCMonth() + 1,
        startDate: start,
        endDate: endDate ? new Date(endDate) : null,
        deadline: deadline ? new Date(deadline) : null,
        isFeatured: role === 'ADMIN' && isFeatured,
        createdById: userId,
      },
    })
    revalidateFestivalPages(festival.slug)

    return NextResponse.json({ festival }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
