// src/app/api/festivals/[id]/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { randomUUID } from 'crypto'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { storageAdmin, PUBLIC_BUCKET } from '@/lib/storage'
import { CITY_COORDS } from '@/lib/festival-options'
import {
  canEditFestival, festivalImageFolder, festivalImagePath, festivalUpdateSchema, revalidateFestivalPages,
} from '@/lib/festivals'

type Ctx = { params: Promise<{ id: string }> }

const include = {
  schedule: { orderBy: [{ date: 'asc' as const }, { time: 'asc' as const }] },
  // Порядок добавления: id создаются по возрастанию
  jury: { orderBy: { id: 'asc' as const } },
  films: { orderBy: { id: 'asc' as const }, include: { film: true } },
}

// Фестиваль вместе с проверкой прав: 401 без входа, 404 если нет, 403 если чужой
async function loadForEdit(id: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return { error: NextResponse.json({ error: 'Не авторизован' }, { status: 401 }) }
  const festival = await prisma.festival.findUnique({ where: { id }, include })
  if (!festival) return { error: NextResponse.json({ error: 'Фестиваль не найден' }, { status: 404 }) }
  if (!canEditFestival(session.user, festival)) {
    return { error: NextResponse.json({ error: 'Нет прав на этот фестиваль' }, { status: 403 }) }
  }
  return { festival, isAdmin: session.user.role === 'ADMIN' }
}

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params
  const loaded = await loadForEdit(id)
  if ('error' in loaded) return loaded.error
  const { festival, isAdmin } = loaded

  const parsed = await parseJson(req, festivalUpdateSchema)
  if ('error' in parsed) return parsed.error
  const { schedule, jury, films, updatedAt, startDate, endDate, deadline, isFeatured, ...main } = parsed.data

  const stale = NextResponse.json({ error: 'Фестиваль уже изменили в другом окне. Обновите страницу и внесите правки ещё раз.' }, { status: 409 })
  if (updatedAt !== festival.updatedAt.toISOString()) return stale

  const catalogIds = films.flatMap(f => f.filmId ? [f.filmId] : [])
  if (new Set(catalogIds).size !== catalogIds.length) {
    return NextResponse.json({ error: 'Один фильм добавлен дважды' }, { status: 400 })
  }
  const catalog = await prisma.film.findMany({ where: { id: { in: catalogIds } } })
  if (catalog.length !== catalogIds.length) {
    return NextResponse.json({ error: 'Фильм не найден в каталоге' }, { status: 400 })
  }

  const coords = CITY_COORDS[main.city]
  const start = new Date(startDate)
  const rows = films.map(f => {
    const country = f.country?.split(',').map(c => c.trim()).filter(Boolean) ?? []
    return {
      isNew: !f.filmId,
      filmId: f.filmId || randomUUID(),
      details: {
        title: f.title, director: f.director, year: f.year, synopsis: f.synopsis, poster: f.poster, trailer: f.trailer,
        country, isKazakh: country.some(c => /^казахстан$/i.test(c)),
      },
      link: { section: f.section, award: f.award, isWinner: !!f.award },
    }
  })
  // Фильм из каталога общий для всего сайта, поэтому его данные меняет только админ
  const edited = isAdmin ? rows.filter(r => {
    const old = catalog.find(c => c.id === r.filmId)
    return old && (Object.keys(r.details) as (keyof typeof r.details)[])
      .some(k => JSON.stringify(r.details[k]) !== JSON.stringify(old[k]))
  }) : []

  try {
    await prisma.$transaction([
      // Условие по updatedAt: если фестиваль сохранили параллельно, вся правка отменяется
      prisma.festival.update({
        where: { id, updatedAt: festival.updatedAt },
        data: {
          ...main,
          month: start.getUTCMonth() + 1,
          startDate: start,
          endDate: endDate ? new Date(endDate) : null,
          deadline: deadline ? new Date(deadline) : null,
          ...(coords && { lat: coords[0], lng: coords[1] }),
          ...(isAdmin && { isFeatured }),
        },
      }),
      prisma.scheduleItem.deleteMany({ where: { festivalId: id } }),
      prisma.scheduleItem.createMany({ data: schedule.map(s => ({ ...s, date: new Date(s.date), festivalId: id })) }),
      prisma.juryMember.deleteMany({ where: { festivalId: id } }),
      prisma.juryMember.createMany({ data: jury.map(j => ({ ...j, festivalId: id })) }),
      prisma.film.createMany({ data: rows.filter(r => r.isNew).map(r => ({ id: r.filmId, ...r.details })) }),
      ...edited.map(r => prisma.film.update({ where: { id: r.filmId }, data: r.details })),
      prisma.festivalFilm.deleteMany({ where: { festivalId: id } }),
      prisma.festivalFilm.createMany({
        data: rows.map(r => ({ ...r.link, festivalId: id, filmId: r.filmId, year: start.getUTCFullYear() })),
      }),
    ])
  } catch (e: any) {
    if (e?.code === 'P2025') return stale
    console.error('[festivals] не удалось сохранить', id, e?.message)
    return NextResponse.json({ error: 'Не удалось сохранить фестиваль' }, { status: 500 })
  }

  // Заменённые обложка и фото жюри больше никому не нужны. Постеры остаются: они принадлежат каталогу
  const kept = new Set([main.coverImage, ...jury.map(j => j.photo)])
  const removed = [festival.coverImage, ...festival.jury.map(j => j.photo)]
    .filter(url => !kept.has(url)).flatMap(url => festivalImagePath(url, id) ?? [])
  if (removed.length) {
    const { error } = await storageAdmin().from(PUBLIC_BUCKET).remove(removed)
    if (error) console.error('[festivals] не удалось удалить старые картинки', id, error.message)
  }

  revalidateFestivalPages(festival.slug)
  const saved = await prisma.festival.findUnique({ where: { id }, include })
  return NextResponse.json({ festival: saved })
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params
  const loaded = await loadForEdit(id)
  if ('error' in loaded) return loaded.error
  const { festival } = loaded

  // Вместе с фестивалем пропали бы чужие заявки и оплаченные билеты
  const [applications, tickets] = await Promise.all([
    prisma.application.count({ where: { festivalId: id } }),
    prisma.ticket.count({ where: { festivalId: id } }),
  ])
  if (applications || tickets) {
    return NextResponse.json({ error: `Удалить нельзя: у фестиваля есть заявки (${applications}) и билеты (${tickets})` }, { status: 409 })
  }

  await prisma.$transaction([
    prisma.favorite.deleteMany({ where: { festivalId: id } }),
    prisma.festival.delete({ where: { id } }),
  ])

  const paths = [festival.coverImage, ...festival.jury.map(j => j.photo)].flatMap(url => festivalImagePath(url, id) ?? [])
  if (paths.length) {
    const { error } = await storageAdmin().from(PUBLIC_BUCKET).remove(paths)
    if (error) console.error('[festivals] не удалось удалить картинки из', festivalImageFolder(id), error.message)
  }

  revalidateFestivalPages(festival.slug)
  return NextResponse.json({ ok: true })
}
