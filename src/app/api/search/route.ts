import { NextRequest, NextResponse } from 'next/server'

const ALL_ITEMS = [
  { type: 'festival', title: 'Евразия IFF', subtitle: 'Алматы · Сентябрь 2025 · Международный', href: '/festivals/eurasia-iff', tags: ['международный','авторское','документальное'] },
  { type: 'festival', title: 'Astana Eco Film', subtitle: 'Астана · Июнь 2025 · Экологический', href: '/festivals/astana-eco-film', tags: ['экология','документальное','природа'] },
  { type: 'festival', title: 'Astana IFF', subtitle: 'Астана · Октябрь 2025 · Индустриальный', href: '/festivals/astana-iff', tags: ['индустрия','питчинг','копродукция'] },
  { type: 'festival', title: 'Turan Film Festival', subtitle: 'Алматы · Май 2025 · Тюркский мир', href: '/festivals/turan-film-festival', tags: ['тюркский','исторический','документальное'] },
  { type: 'festival', title: 'Almaty Film Festival', subtitle: 'Алматы · Ноябрь 2025 · Городской', href: '/festivals/almaty-film-festival', tags: ['короткометражное','анимация','независимое'] },
  { type: 'film', title: 'Балхаш', subtitle: 'реж. Асель Нуркенова · 2024 · Документальный', href: '/films', tags: ['казахстан','документальное','экология','аральское море'] },
  { type: 'film', title: 'Степь зовёт', subtitle: 'реж. Бауыржан Шакенов · 2024 · Драма', href: '/films', tags: ['казахстан','эпос','история','кочевники'] },
  { type: 'film', title: 'Огни Алматы', subtitle: 'реж. Дина Смаилова · 2023 · Короткометражный', href: '/films', tags: ['алматы','ночь','городское','короткий метр'] },
  { type: 'film', title: 'Son of the Nomad', subtitle: 'реж. Yermek Tursunov · 2023 · Драма', href: '/films', tags: ['казахстан','франция','копродукция','каннский'] },
  { type: 'creator', title: 'Асель Нуркенова', subtitle: 'Документальная режиссура · Алматы', href: '/creators', tags: ['режиссёр','документальное','экология'] },
  { type: 'creator', title: 'Бауыржан Шакенов', subtitle: 'Режиссёр · Алматы', href: '/creators', tags: ['режиссёр','драма','история'] },
  { type: 'event', title: 'Казахстанский питчинг 2025', subtitle: 'Алматы · 20 июня 2025', href: '/industry', tags: ['питчинг','финансирование','проект'] },
  { type: 'event', title: 'Воркшоп по монтажу', subtitle: 'Астана · 5 июля 2025 · Онлайн', href: '/industry', tags: ['воркшоп','монтаж','постпродакшн'] },
]

export async function POST(req: NextRequest) {
  const { query, filter } = await req.json()

  if (!query?.trim()) {
    return NextResponse.json({ results: [] })
  }

  const itemsToSearch = filter && filter !== 'all'
    ? ALL_ITEMS.filter(item => item.type === filter)
    : ALL_ITEMS

  const prompt = `Ты — поисковой ассистент казахстанского кинопортала.
Пользователь ищет: "${query}"

Вот список всех доступных элементов (индексы от 0):
${itemsToSearch.map((item, i) => `[${i}] ${item.type}: ${item.title} | ${item.subtitle} | теги: ${item.tags.join(', ')}`).join('\n')}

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
        max_tokens: 100,
        temperature: 0,
      }),
    })

    const data = await response.json()
    const text: string = data.choices?.[0]?.message?.content?.trim() ?? '[]'
    const clean = text.replace(/```json|```/g, '').trim()
    const indices: number[] = JSON.parse(clean)

    const results = indices
      .filter((i: number) => i >= 0 && i < itemsToSearch.length)
      .map((i: number) => itemsToSearch[i])

    return NextResponse.json({ results })
  } catch (e) {
    console.error('OpenAI search error:', e)
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
