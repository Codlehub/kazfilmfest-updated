import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createClient } from '@supabase/supabase-js'

// Без SVG: в нём может быть скрипт, а файл раздаётся из публичного бакета
const AVATAR_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export async function POST(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const userId = (session.user as any).id
  const formData = await req.formData()
  const file = formData.get('avatar') as File

  if (!file) return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })
  const ext = AVATAR_TYPES[file.type]
  if (!ext) return NextResponse.json({ error: 'Только JPG, PNG, WebP или GIF' }, { status: 400 })
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: 'Максимум 2MB' }, { status: 400 })

  const path = `avatars/${userId}.${ext}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const { error } = await supabase.storage
    .from('applications')
    .upload(path, buffer, { contentType: file.type, upsert: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const { data } = supabase.storage.from('applications').getPublicUrl(path)
  const avatarUrl = `${data.publicUrl}?t=${Date.now()}`

  await prisma.user.update({ where: { id: userId }, data: { avatar: avatarUrl } })

  return NextResponse.json({ avatarUrl })
}
