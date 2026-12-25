// src/app/api/admin/storage/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { Prisma } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { storageAdmin, PUBLIC_BUCKET, PRIVATE_BUCKET, privateFileUrl } from '@/lib/storage'

// Перенос личных файлов, загруженных до приватного хранилища. Файлы заявок
// лежали в корне публичного бакета, вложения — в messages/, субтитры заявок —
// в subtitles/application/. Постеры, QR для оплаты и аватары остаются публичными

export const maxDuration = 60

async function checkAdmin() {
  const session = await getServerSession(authOptions)
  return session?.user?.role === 'ADMIN'
}

// Куда переезжает файл из публичного бакета; null — файл остаётся публичным
function targetPath(name: string): string | null {
  if (!name.includes('/')) return `applications/legacy/${name}`
  if (name.startsWith('messages/') || name.startsWith('subtitles/application/')) return name
  return null
}

type StoredFile = { name: string; size: number }

// Личные файлы публичного бакета: корень, messages/ и subtitles/application/
async function listPersonalFiles(prefix = ''): Promise<StoredFile[]> {
  const storage = storageAdmin().from(PUBLIC_BUCKET)
  const result: StoredFile[] = []
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await storage.list(prefix, { limit: 100, offset })
    if (error) throw new Error(error.message)
    for (const item of data) {
      const name = prefix ? `${prefix}/${item.name}` : item.name
      if (item.id === null) {
        // Папка: в постеры, билеты и аватары не заходим
        if (!prefix && item.name !== 'messages' && item.name !== 'subtitles') continue
        if (prefix === 'subtitles' && item.name !== 'application') continue
        result.push(...await listPersonalFiles(name))
      } else if (targetPath(name) && !item.name.startsWith('.emptyFolderPlaceholder')) {
        result.push({ name, size: item.metadata?.size ?? 0 })
      }
    }
    if (data.length < 100) break
  }
  return result
}

// Публичная ссылка на перенесённый файл превращается в ссылку через /api/files.
// Файлы, которые ещё лежат в публичном бакете, не трогаем
function remapUrl(url: unknown, stillPublic: Set<string>): string | null {
  if (typeof url !== 'string') return null
  const match = url.match(/\/storage\/v1\/object\/public\/applications\/([^?#]+)/)
  if (!match) return null
  const name = decodeURIComponent(match[1])
  const target = targetPath(name)
  return target && !stillPublic.has(name) ? privateFileUrl(target) : null
}

async function remapDatabase(stillPublic: Set<string>, apply: boolean) {
  let applications = 0
  let messages = 0

  const apps = await prisma.application.findMany({
    where: { metadata: { not: Prisma.DbNull } },
    select: { id: true, metadata: true },
  })
  for (const app of apps) {
    const meta = { ...(app.metadata as Record<string, any>) }
    let changed = false
    if (Array.isArray(meta.fileUrls)) {
      const next = meta.fileUrls.map((u: unknown) => remapUrl(u, stillPublic) ?? u)
      if (next.some((u: unknown, i: number) => u !== meta.fileUrls[i])) {
        meta.fileUrls = next
        changed = true
      }
    }
    for (const key of ['subtitlesRu', 'subtitlesEn', 'subtitlesKk']) {
      const next = remapUrl(meta[key], stillPublic)
      if (next) {
        meta[key] = next
        changed = true
      }
    }
    if (changed) {
      applications++
      if (apply) await prisma.application.update({ where: { id: app.id }, data: { metadata: meta } })
    }
  }

  const msgs = await prisma.message.findMany({
    where: { fileUrl: { contains: '/storage/v1/object/public/applications/' } },
    select: { id: true, fileUrl: true },
  })
  for (const message of msgs) {
    const next = remapUrl(message.fileUrl, stillPublic)
    if (next) {
      messages++
      if (apply) await prisma.message.update({ where: { id: message.id }, data: { fileUrl: next } })
    }
  }

  return { applications, messages }
}

// Что будет перенесено: файлы, их объём и записи в базе
export async function GET() {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const files = await listPersonalFiles()
  // Предпросмотр считает, что все файлы переедут
  const db = await remapDatabase(new Set(), false)
  return NextResponse.json({
    files: files.length,
    bytes: files.reduce((sum, f) => sum + f.size, 0),
    applications: db.applications,
    messages: db.messages,
  })
}

// Переносит файлы в приватный бакет и обновляет ссылки в базе.
// Повторный запуск безопасен: перенесённых файлов в публичном бакете уже нет
export async function POST() {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const storage = storageAdmin().from(PUBLIC_BUCKET)
  const failed: string[] = []
  let moved = 0
  for (const file of await listPersonalFiles()) {
    const { error } = await storage.move(file.name, targetPath(file.name)!, { destinationBucket: PRIVATE_BUCKET })
    if (error) failed.push(file.name)
    else moved++
  }

  const stillPublic = new Set((await listPersonalFiles()).map(f => f.name))
  const db = await remapDatabase(stillPublic, true)
  return NextResponse.json({ moved, failed, applications: db.applications, messages: db.messages })
}
