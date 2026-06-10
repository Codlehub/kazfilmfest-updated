// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const BASE_PROMPT = `Ты — AI-ассистент платформы KazFilmFest, единой платформы кинофестивалей Казахстана.
Ты знаешь всё о казахстанских фестивалях (список ниже — актуальные данные из базы), а также:
- Казахстанских фильмах: Тюльпан (2008, Каннский МКФ), Айка (2018, лучшая роль Канн), Игла (1988), Кочевник (2005)
- Процессе подачи заявок на участие (раздел /apply)
- Покупке билетов (раздел /tickets)
- Онлайн-трансляциях (раздел /online)
- AI-подборе фестивалей под описание фильма
- Индустриальных событиях: питчинги, мастер-классы, воркшопы
Ты также умеешь:
- Подбирать фестивали под описание фильма пользователя
- Помогать писать питч-листы для заявок
- Отвечать на вопросы об аккредитации (пресса, индустрия)
- Давать советы по продвижению фильма на фестивалях
Отвечай ВСЕГДА на том же языке на котором написал пользователь.
Будь конкретным, полезным и дружелюбным. Ответы до 5-7 предложений если не нужно больше.`

const MONTHS_RU = ['','январе','феврале','марте','апреле','мае','июне',
  'июле','августе','сентябре','октябре','ноябре','декабре']

export async function POST(req: NextRequest) {
  try {
    const { messages, systemContext } = await req.json()

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ message: 'API ключ не настроен.' }, { status: 200 })
    }

    const cleanMessages = messages[0]?.role === 'assistant'
      ? messages.slice(1)
      : messages

    if (cleanMessages.length === 0) {
      return NextResponse.json({ message: 'Задайте вопрос.' }, { status: 200 })
    }

    // Тянем актуальные фестивали из базы
    const festivals = await prisma.festival.findMany({
      select: {
        name: true, city: true, month: true,
        genre: true, type: true, isOnline: true,
        startDate: true, endDate: true, deadline: true,
        description: true, slug: true,
        _count: { select: { applications: true } },
      },
      orderBy: { month: 'asc' },
    }).catch(() => [])

    let festivalsBlock = ''
    if (festivals.length > 0) {
      const lines = festivals.map(f => {
        const dates = f.startDate
          ? `${new Date(f.startDate).toLocaleDateString('ru-RU')}${f.endDate ? ' — ' + new Date(f.endDate).toLocaleDateString('ru-RU') : ''}`
          : `в ${MONTHS_RU[f.month] || f.month}`
        const deadline = f.deadline
          ? `дедлайн заявок: ${new Date(f.deadline).toLocaleDateString('ru-RU')}`
          : 'дедлайн не указан'
        return `• "${f.name}" | ${f.city} | ${dates} | жанры: ${f.genre.join(', ')} | ${f.isOnline ? 'онлайн' : 'офлайн'} | ${deadline} | заявок подано: ${f._count.applications} | страница: /festivals/${f.slug}`
      }).join('\n')
      festivalsBlock = `\n\nАКТУАЛЬНЫЕ ФЕСТИВАЛИ НА ПЛАТФОРМЕ (данные из базы):\n${lines}`
    }

    const systemInstruction = [
      BASE_PROMPT,
      festivalsBlock,
      systemContext ? `\nДОПОЛНИТЕЛЬНЫЙ КОНТЕКСТ:\n${systemContext}` : '',
    ].join('')

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemInstruction },
          ...cleanMessages.map((m: any) => ({
            role: m.role,
            content: m.content,
          })),
        ],
        max_tokens: 1024,
      }),
    })

    const data = await res.json()
    const message = data.choices?.[0]?.message?.content ?? 'Не удалось получить ответ.'
    return NextResponse.json({ message })

  } catch (error: any) {
    console.error('Chat error:', error?.message)
    return NextResponse.json(
      { message: 'Я помогаю с вопросами о кинофестивалях Казахстана. Уточните ваш вопрос или попробуйте позже.' },
      { status: 200 }
    )
  }
}
