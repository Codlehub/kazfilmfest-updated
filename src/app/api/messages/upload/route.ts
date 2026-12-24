// src/app/api/messages/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'crypto'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const ALLOWED_TYPES = [
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'video/webm',
  'video/mp4',
  'video/quicktime', // iOS иногда отдаёт именно этот тип
]

const MAX_SIZE = 60 * 1024 * 1024

// Определяем расширение по MIME, не по имени файла (надёжнее на iOS)
function extFromMime(mime: string): string {
  const map: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
    'application/pdf': 'pdf',
    'application/zip': 'zip',
    'application/x-zip-compressed': 'zip',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  }
  return map[mime] ?? 'bin'
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user)
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File
  if (!file)
    return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })

  // Очищаем MIME от параметров (iOS: "video/mp4; codecs=avc1")
  const rawType = (file.type || '').split(';')[0].trim()

  // Если тип пустой — пробуем угадать по расширению имени файла
  const nameExt = file.name.split('.').pop()?.toLowerCase() ?? ''
  const extMimeMap: Record<string, string> = {
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
    pdf: 'application/pdf',
    zip: 'application/zip',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }
  const baseType = rawType || extMimeMap[nameExt] || 'application/octet-stream'

  const isAllowed =
    ALLOWED_TYPES.includes(baseType) || baseType.startsWith('video/')
  if (!isAllowed) {
    return NextResponse.json(
      { error: 'Недопустимый тип файла. Разрешены: PDF, ZIP, DOC, DOCX, видео' },
      { status: 400 }
    )
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: 'Файл слишком большой (макс. 60MB)' },
      { status: 400 }
    )
  }

  const userId = (session.user as any).id

  // Расширение берём из MIME, а не из имени — надёжнее на iOS
  const ext = extFromMime(baseType)
  // Чистим userId от спецсимволов чтобы URL не содержал невалидных символов
  const safeUserId = String(userId).replace(/[^a-zA-Z0-9_-]/g, '_')
  // Бакет публичный, поэтому имя файла случайное: по времени его можно подобрать
  const path = `messages/${safeUserId}/${randomUUID()}.${ext}`

  const buffer = await file.arrayBuffer()

  const { error } = await supabase.storage
    .from('applications')
    .upload(path, buffer, {
      contentType: baseType,
      upsert: false,
    })

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 })

  const { data: urlData } = supabase.storage
    .from('applications')
    .getPublicUrl(path)

  return NextResponse.json({
    url: urlData.publicUrl,
    fileName: file.name || `file_${Date.now()}.${ext}`,
    fileType: baseType,
  })
}
