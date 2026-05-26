// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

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
Отвечай всегда на русском языке. Будь конкретным, полезным и дружелюбным. Ответы до 5-7 предложений если не нужно больше.`

export async function POST(req: NextRequest) {
  try {
    const { messages, systemContext } = await req.json()

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ message: 'API ключ не настроен.' }, { status: 200 })
    }

    // Убираем начальное приветствие ассистента — Claude API требует первым user
    const apiMessages = messages.filter((m: any) => m.role === 'user' || m.role === 'assistant')
    const startIndex = apiMessages.findIndex((m: any) => m.role === 'user')
    const cleanMessages = startIndex >= 0 ? apiMessages.slice(startIndex) : apiMessages

    if (cleanMessages.length === 0) {
      return NextResponse.json({ message: 'Задайте вопрос.' }, { status: 200 })
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemContext ? `${SYSTEM_PROMPT}\n\n${systemContext}` : SYSTEM_PROMPT,
      messages: cleanMessages.map((m: any) => ({
        role: m.role,
        content: m.content,
      })),
    })

    const message = response.content
      .filter(b => b.type === 'text')
      .map(b => (b as any).text)
      .join('')

    return NextResponse.json({ message })

  } catch (error: any) {
    console.error('Chat API error:', error?.message, error?.status, error?.error)
    return NextResponse.json(
      { message: 'Я помогаю с вопросами о кинофестивалях Казахстана. Уточните ваш вопрос или попробуйте позже.' },
      { status: 200 }
    )
  }
}
