// src/lib/rate-limit.ts
import { NextResponse } from 'next/server'

// Лимит запросов в памяти процесса. На Vercel у каждого инстанса своя память,
// поэтому лимит приблизительный: от всплесков и перебора защищает, но для
// жёстких гарантий нужен общий стор (Upstash Redis, Vercel KV).
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
  }

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfter: 0 }
  }

  bucket.count++
  if (bucket.count > limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) }
  }
  return { ok: true, retryAfter: 0 }
}

export function clientIp(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
}

export function tooManyRequests(retryAfter: number) {
  return NextResponse.json(
    { error: 'Слишком много запросов. Попробуйте позже.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  )
}
