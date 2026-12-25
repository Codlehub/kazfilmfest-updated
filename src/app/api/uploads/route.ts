// src/app/api/uploads/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { randomUUID } from 'crypto'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { parseJson } from '@/lib/validation'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'
import { storageAdmin, PRIVATE_BUCKET, privateFileUrl } from '@/lib/storage'

// Больше бесплатный тариф Supabase не принимает
const MAX_SIZE = 50 * 1024 * 1024

// Что можно загружать и с каким расширением сохранять
const TYPES: Record<'application' | 'message', Record<string, string>> = {
  application: {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'video/mp4': 'mp4',
    'audio/mpeg': 'mp3',
  },
  message: {
    'application/pdf': 'pdf',
    'application/zip': 'zip',
    'application/x-zip-compressed': 'zip',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
  },
}

const schema = z.object({
  kind: z.enum(['application', 'message']),
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().max(200),
  size: z.number().int().positive().max(MAX_SIZE, 'Файл больше 50 МБ'),
})

// Выдаёт подписанную ссылку для загрузки в папку пользователя
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Войдите, чтобы загружать файлы' }, { status: 401 })
  const userId = session.user.id

  const limit = rateLimit(`upload:${userId}`, 30, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { kind, contentType } = parsed.data

  const ext = TYPES[kind][contentType.split(';')[0].trim().toLowerCase()]
  if (!ext) return NextResponse.json({ error: 'Недопустимый тип файла' }, { status: 400 })

  const folder = kind === 'application' ? 'applications' : 'messages'
  const path = `${folder}/${userId}/${randomUUID()}.${ext}`
  const { data, error } = await storageAdmin().from(PRIVATE_BUCKET).createSignedUploadUrl(path)
  if (error || !data) {
    console.error('[uploads]', error?.message)
    return NextResponse.json({ error: 'Хранилище недоступно' }, { status: 502 })
  }

  return NextResponse.json({ uploadUrl: data.signedUrl, fileUrl: privateFileUrl(path) })
}
