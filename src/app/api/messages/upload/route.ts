// src/app/api/messages/upload/route.ts
// ✅ СОЗДАТЬ НОВЫЙ ФАЙЛ по пути: src/app/api/messages/upload/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'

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
]

const MAX_SIZE = 60 * 1024 * 1024 // 10MB

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File

  if (!file) return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Недопустимый тип файла. Разрешены: PDF, ZIP, DOC, DOCX' },
      { status: 400 }
    )
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'Файл слишком большой (макс. 10MB)' }, { status: 400 })
  }

  const userId = (session.user as any).id
  const ext = file.name.split('.').pop()
  const path = `messages/${userId}/${Date.now()}.${ext}`

  const buffer = await file.arrayBuffer()

  const { error } = await supabase.storage
    .from('applications') // ← название вашего бакета в Supabase
    .upload(path, buffer, { contentType: file.type })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data: urlData } = supabase.storage
    .from('applications')
    .getPublicUrl(path)

  return NextResponse.json({
    url: urlData.publicUrl,
    fileName: file.name,
    fileType: file.type,
  })
}
