import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'

const schema = z.object({
  query: z.string().max(200, 'Слишком длинный запрос'),
  filter: z.enum(['all', 'festival', 'film', 'event', 'creator']).default('all'),
})

// Каждый поиск — запрос к OpenAI, поэтому список для модели ограничен
const MAX_PER_TYPE = 200

export async function POST(req: NextRequest) {
  const limit = rateLimit(`search:${clientIp(req)}`, 30, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ results: [], error: parsed.error.issues[0]?.message }, { status: 400 })
  }
  const { query, filter } = parsed.data

  if (!query.trim()) {
    return NextResponse.json({ results: [] })
  }

  // Тянем реальные данные из БД
  const [festivals, films, events, creators] = await Promise.all([
    filter === 'all' || filter === 'festival'
      ? prisma.festival.findMany({
          select: { id: true, slug: true, name: true, nameKz: true, city: true, month: true, genre: true, type: true, isOnline: true },
          take: MAX_PER_TYPE,
        })
      : [],

    filter === 'all' || filter === 'film'
      ? prisma.film.findMany({
          select: { id: true, title: true, titleKz: true, director: true, year: true, genre: true, country: true, isKazakh: true },
          take: MAX_PER_TYPE,
        })
      : [],

    filter === 'all' || filter === 'event'
      ? prisma.industryEvent.findMany({
          select: { id: true, title: true, description: true, type: true, date: true, location: true, isOnline: true },
          take: MAX_PER_TYPE,
        })
      : [],

    // Авторов, которые скрыли себя из каталога, не показываем и в поиске
    filter === 'all' || filter === 'creator'
      ? prisma.creatorProfile.findMany({
          where: { user: { privacyShowInCreators: true } },
          select: { id: true, speciality: true, level: true, user: { select: { name: true, city: true } } },
          take: MAX_PER_TYPE,
        })
      : [],
  ])

  // Формируем единый список для AI
  type SearchItem = {
    type: string
    title: string
    subtitle: string
    href: string
    id: string
  }

  const allItems: SearchItem[] = [
    ...festivals.map((f: any) => ({
      type: 'festival',
      id: f.id,
      title: f.name,
      subtitle: `${f.city} · ${f.type} · ${f.isOnline ? 'Онлайн' : 'Офлайн'} · жанры: ${f.genre.join(', ')}`,
      href: `/festivals/${f.slug}`,
    })),
    ...films.map((f: any) => ({
      type: 'film',
      id: f.id,
      title: f.title.split('|')[0].trim(),
      subtitle: `реж. ${f.director.split('|')[0].trim()} · ${f.year} · ${f.genre.join(', ')} · ${f.country.join(', ')}${f.isKazakh ? ' · 🇰🇿 казахстанский' : ''}`,
      href: '/films',
    })),
    ...events.map((e: any) => ({
      type: 'event',
      id: e.id,
      title: e.title,
      subtitle: `${e.type} · ${e.location || (e.isOnline ? 'Онлайн' : '')} · ${new Date(e.date).toLocaleDateString('ru-RU')}`,
      href: '/industry',
    })),
    ...creators.map((c: any) => ({
      type: 'creator',
      id: c.id,
      title: c.user.name,
      subtitle: `${c.speciality} · ${c.level}${c.user.city ? ' · ' + c.user.city : ''}`,
      href: '/creators',
    })),
  ]

  if (allItems.length === 0) {
    return NextResponse.json({ results: [] })
  }

 const prompt = `Ты — поисковой ассистент казахстанского кинопортала KazFilmFest.
Пользователь ищет: "${query}"

Поиск работает на любом языке (русский, английский, казахский).
Ищи по смыслу, не буквально — например "ecology" = "экология", "director" = "режиссёр", "documentary" = "документальный", "festival" = "фестиваль".

Вот список всех доступных элементов (индексы от 0):
${allItems.map((item, i) => `[${i}] ${item.type}: ${item.title} | ${item.subtitle}`).join('\n')}

Верни ТОЛЬКО JSON массив с индексами релевантных элементов, отсортированных по релевантности. Пример: [0, 3, 7]
Если ничего не подходит — верни пустой массив: []
Отвечай ТОЛЬКО JSON, без пояснений.`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0,
      }),
    })

    const data = await response.json()
    const text: string = data.choices?.[0]?.message?.content?.trim() ?? '[]'
    const clean = text.replace(/```json|```/g, '').trim()
    const indices: number[] = JSON.parse(clean)

    const results = indices
      .filter((i: number) => i >= 0 && i < allItems.length)
      .map((i: number) => allItems[i])

    return NextResponse.json({ results })
  } catch (e) {
    console.error('Search error:', e)
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
