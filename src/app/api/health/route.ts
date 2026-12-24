// src/app/api/health/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Проверка, что сайт и база живы. Раз в день её вызывает cron из vercel.json:
// бесплатный проект Supabase засыпает после недели без запросов
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const festivals = await prisma.festival.count()
    return NextResponse.json({ ok: true, db: 'up', festivals, time: new Date().toISOString() })
  } catch {
    return NextResponse.json({ ok: false, db: 'down' }, { status: 503 })
  }
}
