// src/app/api/recommend/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const { genre, format, city, experience, lang } = await req.json()

  if (!genre) {
    return NextResponse.json({ error: 'Укажите жанр' }, { status: 400 })
  }

  const festivals = await prisma.festival.findMany({
    select: {
      id: true, slug: true, name: true, nameKz: true,
      description: true, city: true, month: true,
      genre: true, type: true, isOnline: true,
      deadline: true, website: true,
      _count: { select: { applications: true } },
    },
  })

  if (festivals.length === 0) {
    return NextResponse.json({ recommendations: [] })
  }

  const monthsRu = ['','январе','феврале','марте','апреле','мае','июне',
    'июле','августе','сентябре','октябре','ноябре','декабре']

  const festivalList = festivals.map((f, i) => {
    const deadline = f.deadline
      ? `дедлайн: ${new Date(f.deadline).toLocaleDateString('ru-RU')}`
      : 'дедлайн не указан'
    return `[${i}] "${f.name}" | город: ${f.city} | жанры: ${f.genre.join(', ')} | тип: ${f.type} | ${f.isOnline ? 'онлайн' : 'офлайн'} | проходит в ${monthsRu[f.month] || f.month} | ${deadline}`
  }).join('\n')

  const userProfile = [
    `жанр: ${genre}`,
    format ? `формат: ${format}` : null,
    city   ? `город: ${city}`   : null,
    experience ? `опыт: ${experience}` : null,
  ].filter(Boolean).join(', ')

  const langMap: Record<string, string> = {
    kz: 'Отвечай на казахском языке.',
    en: 'Answer in English.',
    ru: 'Отвечай на русском языке.',
  }
  const langInstruction = langMap[lang] ?? langMap.ru

  const prompt = `Ты — AI-консультант платформы KazFilmFest. ${langInstruction}

Профиль автора: ${userProfile}

Список фестивалей:
${festivalList}

Выбери 3 наиболее подходящих фестиваля. Верни ТОЛЬКО JSON без markdown и пояснений:
{"recommendations":[{"index":<число>,"reason":"<1-2 предложения почему подходит>","tip":"<практический совет>"}]}`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 1000,
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await response.json()
    const text: string = data.choices?.[0]?.message?.content?.trim() ?? '{}'
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)

    const recommendations = (parsed.recommendations ?? [])
      .filter((r: any) => r.index >= 0 && r.index < festivals.length)
      .map((r: any) => ({
        festival: festivals[r.index],
        reason: r.reason,
        tip: r.tip,
      }))

    return NextResponse.json({ recommendations })
  } catch (e) {
    console.error('Recommend error:', e)
    return NextResponse.json({ recommendations: [] }, { status: 500 })
  }
}
