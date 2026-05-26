// src/app/online/page.tsx
'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Globe, Play, Subtitles, X } from 'lucide-react'
import { Comments } from '@/components/ui/Comments'

const SUBTITLES: Record<string, Record<string, string[]>> = {
  ru: [
    '00:00:00 --> 00:00:05',
    'Добро пожаловать на Astana Eco Film Festival',
    '',
    '00:00:06 --> 00:00:11',
    'Конкурсная программа. День второй.',
    '',
    '00:00:12 --> 00:00:18',
    'Фильм "Балхаш" — режиссёр Асель Нуркенова',
  ],
  en: [
    '00:00:00 --> 00:00:05',
    'Welcome to the Astana Eco Film Festival',
    '',
    '00:00:06 --> 00:00:11',
    'Competition Programme. Day Two.',
    '',
    '00:00:12 --> 00:00:18',
    '"Balkhash" — directed by Asel Nurkenova',
  ],
  kz: [
    '00:00:00 --> 00:00:05',
    'Astana Eco Film фестиваліне қош келдіңіз',
    '',
    '00:00:06 --> 00:00:11',
    'Конкурстық бағдарлама. Екінші күн.',
    '',
    '00:00:12 --> 00:00:18',
    '"Балқаш" — режиссер Асель Нүркенова',
  ],
}

const STREAMS = [
  { id: '1', title: 'Евразия IFF — Церемония открытия', festival: 'Евразия IFF', date: 'Сентябрь 2025', status: 'upcoming', viewers: null },
  { id: '2', title: 'Astana Eco Film — Конкурсная программа', festival: 'Astana Eco Film', date: '5 июня 2025', status: 'live', viewers: 1240 },
  { id: '3', title: 'Turan FF — Q&A с режиссёрами', festival: 'Turan Film Festival', date: '22 мая 2025', status: 'archive', viewers: 3500 },
]

type SubLang = 'off' | 'ru' | 'en' | 'kz'

function StreamCard({ stream }: { stream: typeof STREAMS[0] }) {
  const [open, setOpen] = useState(false)
  const [subLang, setSubLang] = useState<SubLang>('off')
  const [subOpen, setSubOpen] = useState(false)

  const SUB_OPTIONS: { code: SubLang; label: string }[] = [
    { code: 'off', label: 'Выкл.' },
    { code: 'ru', label: 'Русский' },
    { code: 'en', label: 'English' },
    { code: 'kz', label: 'Қазақша' },
  ]

  return (
    <div className="card overflow-hidden">
      {/* Thumbnail */}
      <div className="h-36 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center relative">
        <Play size={32} className="text-white/30" />

        {stream.status === 'live' && (
          <div className="absolute top-3 left-3 live-indicator bg-white/10 backdrop-blur-sm px-2 py-1 rounded-full">
            <span className="live-dot" /> LIVE · {stream.viewers?.toLocaleString()} зрителей
          </div>
        )}
        {stream.status === 'upcoming' && (
          <div className="absolute top-3 left-3">
            <span className="badge bg-white/10 text-white backdrop-blur-sm">Скоро</span>
          </div>
        )}
        {stream.status === 'archive' && (
          <div className="absolute top-3 left-3">
            <span className="badge bg-white/10 text-white backdrop-blur-sm">Архив · {stream.viewers?.toLocaleString()} просмотров</span>
          </div>
        )}

        {/* Subtitles overlay (live/archive only) */}
        {open && subLang !== 'off' && SUBTITLES[subLang] && (
          <div className="absolute bottom-3 left-3 right-3 text-center">
            <div className="inline-block bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg leading-relaxed max-w-full">
              {SUBTITLES[subLang].filter(l => !l.includes('-->')).filter(Boolean).slice(0, 2).join(' ')}
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="text-xs text-[var(--muted)] mb-1">{stream.festival}</div>
        <h3 className="font-semibold text-sm mb-1">{stream.title}</h3>
        <div className="text-xs text-[var(--muted)] mb-3">{stream.date}</div>

        {/* Subtitle selector (for live/archive) */}
        {(stream.status === 'live' || stream.status === 'archive') && (
          <div className="relative mb-3">
            <button
              onClick={() => setSubOpen(!subOpen)}
              className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-[var(--border)] hover:border-brand-400 hover:text-brand-600 transition-colors w-full"
            >
              <Subtitles size={13} />
              <span className="flex-1 text-left">
                Субтитры: {SUB_OPTIONS.find(o => o.code === subLang)?.label}
              </span>
              <span className="opacity-40">▾</span>
            </button>
            {subOpen && (
              <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white border border-[var(--border)] rounded-xl shadow-lg overflow-hidden">
                {SUB_OPTIONS.map(opt => (
                  <button
                    key={opt.code}
                    onClick={() => { setSubLang(opt.code); setSubOpen(false) }}
                    className={`flex items-center gap-2 px-3 py-2 text-xs w-full hover:bg-surface transition-colors ${subLang === opt.code ? 'text-brand-600 font-semibold bg-brand-50' : ''}`}
                  >
                    {subLang === opt.code && '✓'} {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action button */}
        {stream.status === 'live' ? (
          <button onClick={() => setOpen(!open)} className="btn-primary w-full justify-center text-xs py-2">
            <span className="live-dot mr-1" /> {open ? 'Закрыть плеер' : 'Смотреть сейчас'}
          </button>
        ) : stream.status === 'upcoming' ? (
          <Link href="/apply?type=online" className="btn-outline w-full justify-center text-xs py-2 block text-center">
            Зарегистрироваться
          </Link>
        ) : (
          <button onClick={() => setOpen(!open)} className="btn-outline w-full justify-center text-xs py-2">
            <Play size={12} /> {open ? 'Закрыть' : 'Смотреть архив'}
          </button>
        )}
      </div>

      {/* Expanded player + comments */}
      {open && stream.status !== 'upcoming' && (
        <div className="border-t border-[var(--border)] p-4 bg-surface">
          <div className="relative rounded-xl bg-gray-900 flex items-center justify-center h-40 mb-4">
            <div className="text-white/40 text-sm text-center">
              <Play size={24} className="mx-auto mb-1" />
              <p className="text-xs">Плеер недоступен в демо-режиме</p>
            </div>
            {subLang !== 'off' && (
              <div className="absolute bottom-3 left-0 right-0 text-center px-4">
                <span className="inline-block bg-black/80 text-white text-xs px-3 py-1 rounded-lg">
                  {SUBTITLES[subLang]?.filter(l => !l.includes('-->')).filter(Boolean)[0]}
                </span>
              </div>
            )}
            <button onClick={() => setOpen(false)} className="absolute top-2 right-2 p-1 rounded-lg bg-white/10 text-white hover:bg-white/20">
              <X size={14} />
            </button>
          </div>

          {/* SRT download */}
          <div className="flex gap-2 flex-wrap mb-2">
            {(['ru', 'en', 'kz'] as const).map(lang => (
              <a
                key={lang}
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(
                  SUBTITLES[lang].join('\n')
                )}`}
                download={`subtitles_${lang}.srt`}
                className="text-xs px-2 py-1 rounded-lg border border-[var(--border)] hover:border-brand-400 hover:text-brand-600 transition-colors"
              >
                ↓ SRT ({lang.toUpperCase()})
              </a>
            ))}
          </div>

          <Comments streamId={stream.id} title="Обсуждение трансляции" />
        </div>
      )}
    </div>
  )
}

export default function OnlinePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-2">Онлайн-трансляции</h1>
        <p className="text-[var(--muted)]">Смотрите казахстанское кино из любой точки мира</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STREAMS.map(stream => (
          <StreamCard key={stream.id} stream={stream} />
        ))}
      </div>

      <div className="mt-10 bg-dark text-white rounded-2xl p-6 text-center">
        <Globe size={32} className="mx-auto mb-3 text-brand-400" />
        <h2 className="font-display text-xl font-bold mb-2">Смотрите из любой страны</h2>
        <p className="text-white/50 mb-4 text-sm">
          Онлайн-билет всего за 500 ₸ — доступ ко всем трансляциям фестиваля
        </p>
        <Link href="/tickets" className="btn-primary">Купить онлайн-билет</Link>
      </div>
    </div>
  )
}
