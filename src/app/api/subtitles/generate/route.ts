import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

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

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }

    const { videoUrl, entityType, entityId } = await req.json()

    if (!videoUrl || !entityType || !entityId) {
      return NextResponse.json({ error: 'Не хватает параметров' }, { status: 400 })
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

    // Скачиваем видео
    const videoRes = await fetch(videoUrl)
    if (!videoRes.ok) throw new Error('Не удалось скачать видео')

    const videoBuffer = await videoRes.arrayBuffer()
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

    await supabase.storage.from('applications').upload(ruPath, Buffer.from(vttRu), { contentType: 'text/vtt', upsert: true })
    await supabase.storage.from('applications').upload(enPath, Buffer.from(vttEn), { contentType: 'text/vtt', upsert: true })
    await supabase.storage.from('applications').upload(kkPath, Buffer.from(vttKk), { contentType: 'text/vtt', upsert: true })

    const { data: ruUrl } = supabase.storage.from('applications').getPublicUrl(ruPath)
    const { data: enUrl } = supabase.storage.from('applications').getPublicUrl(enPath)
    const { data: kkUrl } = supabase.storage.from('applications').getPublicUrl(kkPath)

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
