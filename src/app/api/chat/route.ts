// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `Ты — AI-ассистент платформы KazFilmFest, единой платформы кинофестивалей Казахстана.
Ты знаешь всё о:
- 6 фестивалях: Евразия IFF (Алматы, сентябрь), Almaty Film Festival (ноябрь), Astana IFF (октябрь), Astana Eco Film (июнь), Turan Film Festival (Шымкент, май)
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
Отвечай ВСЕГДА на том же языке на котором написал пользователь. Если пользователь пишет на русском — отвечай на русском. Если на английском — отвечай на английском. Если на казахском — отвечай на казахском. Будь конкретным, полезным и дружелюбным. Ответы до 5-7 предложений если не нужно больше.`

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

    const systemInstruction = systemContext ? `${SYSTEM_PROMPT}\n\n${systemContext}` : SYSTEM_PROMPT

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
    console.error('Error:', error?.message)
    return NextResponse.json(
      { message: 'Я помогаю с вопросами о кинофестивалях Казахстана. Уточните ваш вопрос или попробуйте позже.' },
      { status: 200 }
    )
  }
}
