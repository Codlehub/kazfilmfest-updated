'use client'
import { useRef, useState } from 'react'
import { Subtitles, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface VideoPlayerProps {
  videoUrl: string
  subtitlesRu?: string | null
  subtitlesEn?: string | null
  subtitlesStatus?: string | null
  entityType: 'film' | 'event' | 'application'
  entityId: string
  canGenerate?: boolean // показывать кнопку только админам/владельцам
}

export function VideoPlayer({
  videoUrl,
  subtitlesRu,
  subtitlesEn,
  subtitlesStatus,
  entityType,
  entityId,
  canGenerate = false,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [activeLang, setActiveLang] = useState<'ru' | 'en' | 'off'>('off')
  const [generating, setGenerating] = useState(false)
  const [status, setStatus] = useState(subtitlesStatus || 'none')
  const [ruUrl, setRuUrl] = useState(subtitlesRu)
  const [enUrl, setEnUrl] = useState(subtitlesEn)

  const hasSubtitles = status === 'done' && (ruUrl || enUrl)

  const generate = async () => {
    setGenerating(true)
    setStatus('processing')
    toast.loading('Генерирую субтитры... это займёт 1-2 минуты', { id: 'subs' })

    try {
      const res = await fetch('/api/subtitles/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrl, entityType, entityId }),
      })
      const data = await res.json()

      if (res.ok) {
        setRuUrl(data.subtitlesRu)
        setEnUrl(data.subtitlesEn)
        setStatus('done')
        setActiveLang('ru')
        toast.success('Субтитры готовы!', { id: 'subs' })
      } else {
        setStatus('error')
        toast.error(data.error || 'Ошибка генерации', { id: 'subs' })
      }
    } catch {
      setStatus('error')
      toast.error('Ошибка сети', { id: 'subs' })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-2">
      {/* Видео */}
      <div className="relative rounded-2xl overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          className="w-full max-h-[500px]"
          crossOrigin="anonymous"
        >
          {/* Русские субтитры */}
          {ruUrl && (
            <track
              key={`ru-${activeLang}`}
              src={ruUrl}
              kind="subtitles"
              srcLang="ru"
              label="Русский"
              default={activeLang === 'ru'}
            />
          )}
          {/* Английские субтитры */}
          {enUrl && (
            <track
              key={`en-${activeLang}`}
              src={enUrl}
              kind="subtitles"
              srcLang="en"
              label="English"
              default={activeLang === 'en'}
            />
          )}
        </video>
      </div>

      {/* Панель субтитров */}
      <div className="flex items-center gap-3 flex-wrap">

        {/* Переключатель языка */}
        {hasSubtitles && (
          <div className="flex items-center gap-1 bg-[var(--surface)] rounded-xl p-1">
            <Subtitles size={14} className="text-[var(--muted)] ml-1" />
            {(['off', 'ru', 'en'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => {
                  setActiveLang(lang)
                  // Управляем треками через DOM
                  const video = videoRef.current
                  if (!video) return
                  Array.from(video.textTracks).forEach(track => {
                    if (lang === 'off') {
                      track.mode = 'disabled'
                    } else if (track.language === lang) {
                      track.mode = 'showing'
                    } else {
                      track.mode = 'disabled'
                    }
                  })
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeLang === lang
                    ? 'bg-white shadow text-brand-600'
                    : 'text-[var(--muted)] hover:text-dark'
                }`}
              >
                {lang === 'off' ? 'Выкл' : lang === 'ru' ? '🇷🇺 RU' : '🇬🇧 EN'}
              </button>
            ))}
          </div>
        )}

        {/* Статус / кнопка генерации */}
        {canGenerate && (
          <>
            {status === 'none' && (
              <button
                onClick={generate}
                disabled={generating}
                className="flex items-center gap-1.5 text-xs bg-brand-500 text-white px-3 py-1.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50"
              >
                <Subtitles size={13} />
                Создать субтитры (AI)
              </button>
            )}
            {status === 'processing' && (
              <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Loader2 size={13} className="animate-spin" />
                Генерирую субтитры...
              </span>
            )}
            {status === 'done' && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600">
                <CheckCircle size={13} />
                Субтитры готовы
              </span>
            )}
            {status === 'error' && (
              <button
                onClick={generate}
                className="flex items-center gap-1.5 text-xs text-red-500 hover:underline"
              >
                <AlertCircle size={13} />
                Ошибка — попробовать снова
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
