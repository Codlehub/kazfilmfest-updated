// src/app/api/festivals/[id]/image/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { randomUUID } from 'crypto'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'
import { storageAdmin, PUBLIC_BUCKET } from '@/lib/storage'
import { canEditFestival, festivalImageFolder } from '@/lib/festivals'

// Без SVG: в нём может быть скрипт, а файл раздаётся из публичного бакета
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
// Vercel не принимает запросы больше 4,5 МБ; браузер заранее уменьшает картинку
const MAX_SIZE = 4 * 1024 * 1024

// Обложка фестиваля, фото жюри или постер фильма
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const festival = await prisma.festival.findUnique({ where: { id }, select: { createdById: true } })
  if (!festival) return NextResponse.json({ error: 'Фестиваль не найден' }, { status: 404 })
  if (!canEditFestival(session.user, festival)) {
    return NextResponse.json({ error: 'Нет прав на этот фестиваль' }, { status: 403 })
  }

  const limit = rateLimit(`festival-image:${session.user.id}`, 200, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const file = (await req.formData().catch(() => null))?.get('image')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Файл не найден' }, { status: 400 })
  const ext = TYPES[file.type]
  if (!ext) return NextResponse.json({ error: 'Только JPG, PNG или WebP' }, { status: 400 })
  if (file.size > MAX_SIZE) return NextResponse.json({ error: 'Картинка больше 4 МБ' }, { status: 400 })

  const path = `${festivalImageFolder(id)}${randomUUID()}.${ext}`
  const bucket = storageAdmin().from(PUBLIC_BUCKET)
  const { error } = await bucket.upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type })
  if (error) {
    console.error('[festivals] не удалось загрузить картинку', error.message)
    return NextResponse.json({ error: 'Хранилище недоступно, попробуйте позже' }, { status: 502 })
  }
  return NextResponse.json({ url: bucket.getPublicUrl(path).data.publicUrl })
}
