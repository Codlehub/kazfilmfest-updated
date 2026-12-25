import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { parseJson, isOwnStorageUrl } from '@/lib/validation'
import { rateLimit, tooManyRequests } from '@/lib/rate-limit'
import { storageAdmin, PUBLIC_BUCKET, PRIVATE_BUCKET, privateFileUrl, privatePathFromUrl } from '@/lib/storage'

function secondsToVtt(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const ms = Math.round((seconds % 1) * 1000)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
}

function buildVtt(segments: any[]): string {
  let vtt = 'WEBVTT\n\n'
  segments.forEach((seg, i) => {
    vtt += `${i + 1}\n`
    vtt += `${secondsToVtt(seg.start)} --> ${secondsToVtt(seg.end)}\n`
    vtt += `${seg.text.trim()}\n\n`
  })
  return vtt
}

async function translateVtt(vtt: string, targetLang: 'ru' | 'en' | 'kk'): Promise<string> {
  const langNames: Record<string, string> = {
    ru: 'русский',
    en: 'английский',
    kk: 'казахский',
  }

  const lines = vtt.split('\n')
  const textLines: { index: number; text: string }[] = []

  lines.forEach((line, i) => {
    const isHeader = line === 'WEBVTT' || line === ''
    const isNumber = /^\d+$/.test(line)
    const isTimecode = /-->/.test(line)
    if (!isHeader && !isNumber && !isTimecode && line.trim()) {
      textLines.push({ index: i, text: line })
    }
  })

  const batchSize = 50
  for (let i = 0; i < textLines.length; i += batchSize) {
    const batch = textLines.slice(i, i + batchSize)
    const toTranslate = batch.map(b => b.text).join('\n---\n')

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Ты переводчик субтитров. Переведи каждую строку на ${langNames[targetLang]} язык.
Строки разделены "---". Верни ТОЛЬКО переведённые строки, разделённые "---", без пояснений.`,
          },
          { role: 'user', content: toTranslate },
        ],
        max_tokens: 2000,
      }),
    })

    const data = await res.json()
    const rawTranslated = data.choices?.[0]?.message?.content || ''
    const translated = rawTranslated.split(/\n?---\n?/)

    batch.forEach((b, j) => {
      if (translated[j]) lines[b.index] = translated[j].trim()
    })
  }

  return lines.join('\n')
}

const schema = z.object({
  videoUrl: z.string().min(1, 'Не хватает параметров').max(1000),
  entityType: z.enum(['film', 'application', 'event']),
  entityId: z.string().min(1, 'Не хватает параметров').max(100),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }

    // Whisper и перевод на три языка стоят денег, поэтому не чаще 3 раз в час
    const limit = rateLimit(`subtitles:${session.user.id}`, 3, 60 * 60_000)
    if (!limit.ok) return tooManyRequests(limit.retryAfter)

    const parsed = await parseJson(req, schema)
    if ('error' in parsed) return parsed.error
    const { videoUrl, entityType, entityId } = parsed.data

    // Сервер сам скачивает видео по ссылке, поэтому принимаем только файлы
    // из нашего хранилища: заявки — свои и из их же файлов, фильмы и события —
    // только для админов и организаторов
    const privatePath = privatePathFromUrl(videoUrl)
    if (!privatePath && !isOwnStorageUrl(videoUrl)) {
      return NextResponse.json({ error: 'Видео должно лежать в хранилище платформы' }, { status: 400 })
    }
    const role = session.user.role
    if (entityType === 'application') {
      const app = await prisma.application.findUnique({ where: { id: entityId }, select: { userId: true, metadata: true } })
      if (!app) return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 })
      if (app.userId !== session.user.id && role !== 'ADMIN') {
        return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
      }
      const fileUrls = (app.metadata as Record<string, any> | null)?.fileUrls
      if (!Array.isArray(fileUrls) || !fileUrls.includes(videoUrl)) {
        return NextResponse.json({ error: 'Видео не относится к этой заявке' }, { status: 400 })
      }
    } else if (role !== 'ADMIN' && role !== 'ORGANIZER') {
      return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
    }

    // Помечаем статус "в процессе"
    if (entityType === 'film') {
      await prisma.film.update({
        where: { id: entityId },
        data: { subtitlesStatus: 'processing' } as any,
      })
    } else if (entityType === 'application') {
      const app = await prisma.application.findUnique({ where: { id: entityId } })
      const existingMeta = (app?.metadata as Record<string, any>) || {}
      await prisma.application.update({
        where: { id: entityId },
        data: { metadata: { ...existingMeta, subtitlesStatus: 'processing' } },
      })
    } else {
      await prisma.industryEvent.update({
        where: { id: entityId },
        data: { subtitlesStatus: 'processing' } as any,
      })
    }

    // Скачиваем видео: новые файлы — из приватного бакета, старые — по публичной ссылке
    let videoBuffer: ArrayBuffer
    if (privatePath) {
      const { data, error } = await storageAdmin().from(PRIVATE_BUCKET).download(privatePath)
      if (error || !data) throw new Error('Не удалось скачать видео')
      videoBuffer = await data.arrayBuffer()
    } else {
      const videoRes = await fetch(videoUrl)
      if (!videoRes.ok) throw new Error('Не удалось скачать видео')
      videoBuffer = await videoRes.arrayBuffer()
    }
    const videoBlob = new Blob([videoBuffer], { type: 'video/mp4' })

    const MAX_SIZE = 24 * 1024 * 1024
    const finalBlob = videoBlob.size > MAX_SIZE
      ? videoBlob.slice(0, MAX_SIZE, 'video/mp4')
      : videoBlob

    // Отправляем в Whisper без указания языка — автоопределение
    const formData = new FormData()
    formData.append('file', finalBlob, 'video.mp4')
    formData.append('model', 'whisper-1')
    formData.append('response_format', 'verbose_json')
    formData.append('timestamp_granularities[]', 'segment')

    const whisperRes = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
      body: formData,
    })

    if (!whisperRes.ok) {
      const err = await whisperRes.json()
      throw new Error(err.error?.message || 'Ошибка Whisper')
    }

    const whisperData = await whisperRes.json()
    const segments = whisperData.segments || []
    const detectedLang: string = whisperData.language || 'ru' // 'ru', 'en', 'kk', etc.
    console.log('[Whisper] detectedLang:', detectedLang)
    console.log('[Whisper] segments count:', segments.length)

    if (segments.length === 0) {
      throw new Error('Субтитры не найдены — возможно видео без речи')
    }

    const vttOriginal = buildVtt(segments)

    // Генерируем все три языка на основе определённого языка
    let vttRu: string, vttEn: string, vttKk: string

    if (detectedLang === 'ru') {
      vttRu = vttOriginal
      vttEn = await translateVtt(vttOriginal, 'en')
      vttKk = await translateVtt(vttOriginal, 'kk')
    } else if (detectedLang === 'en') {
      vttEn = vttOriginal
      vttRu = await translateVtt(vttOriginal, 'ru')
      vttKk = await translateVtt(vttOriginal, 'kk')
    } else if (detectedLang === 'kk') {
      vttKk = vttOriginal
      vttRu = await translateVtt(vttOriginal, 'ru')
      vttEn = await translateVtt(vttOriginal, 'en')
    } else {
      // Для других языков переводим на все три
      vttRu = await translateVtt(vttOriginal, 'ru')
      vttEn = await translateVtt(vttOriginal, 'en')
      vttKk = await translateVtt(vttOriginal, 'kk')
    }

    // Сохраняем VTT в Supabase Storage
    const ruPath = `subtitles/${entityType}/${entityId}/ru.vtt`
    const enPath = `subtitles/${entityType}/${entityId}/en.vtt`
    const kkPath = `subtitles/${entityType}/${entityId}/kk.vtt`

    // Субтитры заявки приватные, как и само видео; у фильмов и событий — публичные
    const isPrivate = entityType === 'application'
    const bucket = storageAdmin().from(isPrivate ? PRIVATE_BUCKET : PUBLIC_BUCKET)
    await bucket.upload(ruPath, Buffer.from(vttRu), { contentType: 'text/vtt', upsert: true })
    await bucket.upload(enPath, Buffer.from(vttEn), { contentType: 'text/vtt', upsert: true })
    await bucket.upload(kkPath, Buffer.from(vttKk), { contentType: 'text/vtt', upsert: true })

    const fileUrl = (path: string) => ({ publicUrl: isPrivate ? privateFileUrl(path) : bucket.getPublicUrl(path).data.publicUrl })
    const ruUrl = fileUrl(ruPath)
    const enUrl = fileUrl(enPath)
    const kkUrl = fileUrl(kkPath)

    // Сохраняем ссылки в БД
    if (entityType === 'film') {
      await prisma.film.update({
        where: { id: entityId },
        data: {
          subtitlesRu: ruUrl.publicUrl,
          subtitlesEn: enUrl.publicUrl,
          subtitlesKk: kkUrl.publicUrl,
          subtitlesStatus: 'done',
        } as any,
      })
    } else if (entityType === 'application') {
      const app = await prisma.application.findUnique({ where: { id: entityId } })
      const existingMeta = (app?.metadata as Record<string, any>) || {}
      await prisma.application.update({
        where: { id: entityId },
        data: {
          metadata: {
            ...existingMeta,
            subtitlesRu: ruUrl.publicUrl,
            subtitlesEn: enUrl.publicUrl,
            subtitlesKk: kkUrl.publicUrl,
            subtitlesStatus: 'done',
          },
        },
      })
    } else {
      await prisma.industryEvent.update({
        where: { id: entityId },
        data: {
          subtitlesRu: ruUrl.publicUrl,
          subtitlesEn: enUrl.publicUrl,
          subtitlesKk: kkUrl.publicUrl,
          subtitlesStatus: 'done',
        } as any,
      })
    }

    return NextResponse.json({
      ok: true,
      detectedLang,
      subtitlesRu: ruUrl.publicUrl,
      subtitlesEn: enUrl.publicUrl,
      subtitlesKk: kkUrl.publicUrl,
    })

  } catch (err: any) {
    console.error('[subtitles/generate]', err)
    return NextResponse.json({ error: err.message || 'Ошибка сервера' }, { status: 500 })
  }
}
