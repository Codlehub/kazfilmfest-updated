// src/app/api/files/[...path]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { storageAdmin, PRIVATE_BUCKET, privateFileUrl, isSafePath } from '@/lib/storage'

// Подписанная ссылка живёт 4 часа: столько может идти фестивальный фильм
const SIGNED_URL_TTL = 4 * 60 * 60

// Отдаёт приватный файл после проверки прав
export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const { path: segments } = await params
  const path = segments.join('/')
  if (!isSafePath(path)) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })

  if (!(await canRead(path, session.user.id, session.user.role))) {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
  }

  const storage = storageAdmin().from(PRIVATE_BUCKET)

  // Субтитры отдаём сами: <track> плохо переносит редирект на чужой домен
  if (path.endsWith('.vtt')) {
    const { data, error } = await storage.download(path)
    if (error || !data) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
    return new NextResponse(await data.text(), {
      headers: { 'Content-Type': 'text/vtt; charset=utf-8', 'Cache-Control': 'private, max-age=300' },
    })
  }

  const { data, error } = await storage.createSignedUrl(path, SIGNED_URL_TTL)
  if (error || !data) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  return NextResponse.redirect(data.signedUrl, { status: 302, headers: { 'Cache-Control': 'private, max-age=600' } })
}

// Заявки видят автор и админ, вложения — только участники переписки,
// субтитры заявки — её автор и админ
async function canRead(path: string, userId: string, role: string) {
  const [folder, owner] = path.split('/')
  const url = privateFileUrl(path)

  if (folder === 'applications') {
    if (owner === userId || role === 'ADMIN') return true
    // У старых файлов в applications/legacy владельца видно только по заявке
    const app = await prisma.application.findFirst({
      where: { userId, metadata: { path: ['fileUrls'], array_contains: [url] } },
      select: { id: true },
    })
    return !!app
  }

  if (folder === 'messages') {
    if (owner === userId) return true
    const message = await prisma.message.findFirst({
      where: { fileUrl: url, conversation: { OR: [{ creatorId: userId }, { senderId: userId }] } },
      select: { id: true },
    })
    return !!message
  }

  if (folder === 'subtitles') {
    // subtitles/application/<id заявки>/<язык>.vtt
    if (role === 'ADMIN') return true
    const app = await prisma.application.findFirst({ where: { id: path.split('/')[2], userId }, select: { id: true } })
    return !!app
  }

  return false
}
