// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { acceptsApplications } from '@/lib/utils'
import { rateLimit, clientIp } from '@/lib/rate-limit'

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

// Дополнительные инструкции выбираются на сервере. Свой системный промпт клиент
// передать не может, иначе чат становится бесплатным доступом к GPT
const MODES = {
  pitch: 'Ты помощник по написанию заявок на кинофестивали Казахстана.',
} as const

const schema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(8000),
  })).min(1).max(200),
  mode: z.enum(['pitch']).optional(),
})

// Сколько последних сообщений отправляем модели
const HISTORY_LIMIT = 12

const MONTHS_RU = ['','январе','феврале','марте','апреле','мае','июне',
  'июле','августе','сентябре','октябре','ноябре','декабре']

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`chat:${clientIp(req)}`, 20, 10 * 60_000)
    if (!limit.ok) {
      return NextResponse.json(
        { message: 'Слишком много сообщений подряд. Попробуйте через несколько минут.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
      )
    }

    const parsed = schema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ message: 'Сообщение пустое или слишком длинное.' }, { status: 400 })
    }
    const { messages, mode } = parsed.data

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ message: 'API ключ не настроен.' }, { status: 200 })
    }

    const cleanMessages = (messages[0]?.role === 'assistant'
      ? messages.slice(1)
      : messages
    ).slice(-HISTORY_LIMIT)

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
        const status = acceptsApplications(f) ? 'приём заявок открыт' : 'приём заявок закрыт'
        return `• "${f.name}" | ${f.city} | ${dates} | жанры: ${f.genre.join(', ')} | ${f.isOnline ? 'онлайн' : 'офлайн'} | ${deadline} | ${status} | заявок подано: ${f._count.applications} | страница: /festivals/${f.slug}`
      }).join('\n')
      festivalsBlock = `\n\nАКТУАЛЬНЫЕ ФЕСТИВАЛИ НА ПЛАТФОРМЕ (данные из базы):\n${lines}`
    }

    const systemInstruction = [
      BASE_PROMPT,
      festivalsBlock,
      mode ? `\nДОПОЛНИТЕЛЬНЫЙ КОНТЕКСТ:\n${MODES[mode]}` : '',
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
          ...cleanMessages,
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
