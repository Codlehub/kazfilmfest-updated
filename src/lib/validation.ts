// src/lib/validation.ts
import { NextResponse } from 'next/server'
import { z } from 'zod'

// Разбирает JSON запроса по схеме. При ошибке возвращает готовый ответ 400
export async function parseJson<T extends z.ZodType>(req: Request, schema: T) {
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Некорректные данные'
    return { error: NextResponse.json({ error: message }, { status: 400 }) }
  }
  return { data: parsed.data as z.infer<T> }
}

// Ссылки на файлы принимаем только из нашего хранилища Supabase.
// URL разбираем, чтобы путь с «..» не увёл за пределы публичных файлов
export function isOwnStorageUrl(url: string) {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  let host: string | null = null
  try {
    host = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host : null
  } catch {}
  return parsed.protocol === 'https:'
    && (host ? parsed.host === host : parsed.host.endsWith('.supabase.co'))
    && parsed.pathname.startsWith('/storage/v1/object/public/')
}
