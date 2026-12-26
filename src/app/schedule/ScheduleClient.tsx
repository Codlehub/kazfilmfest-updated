'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Award, Calendar, CalendarPlus, Clock, Film, MapPin, Mic, Users } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'

const TYPE_STYLE: Record<string, { cls: string; icon: typeof Film }> = {
  screening:    { cls: 'badge-intl',  icon: Film },
  ceremony:     { cls: 'badge-youth', icon: Award },
  masterclass:  { cls: 'badge-eco',   icon: Mic },
  pitching:     { cls: 'badge-urban', icon: Mic },
  discussion:   { cls: 'badge-online', icon: Mic },
  networking:   { cls: 'badge bg-gray-100 text-gray-700', icon: Users },
  organization: { cls: 'badge bg-gray-100 text-gray-700', icon: Users },
}
const LOCALES = { ru: 'ru-RU', en: 'en-GB', kz: 'kk-KZ' }

type Item = { id: string; date: string; time: string; title: string; description: string | null; venue: string | null; type: string | null }
type Festival = { slug: string; name: string; city: string; schedule: Item[] }

// Файл .ics открывается в Google, Apple и Outlook. Время в базе — казахстанское, UTC+5
function downloadIcs(item: Item, festival: Festival) {
  const start = new Date(`${item.date}T${item.time}:00+05:00`)
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KazFilmFest//RU', 'BEGIN:VEVENT',
    `UID:${item.id}@kazfilmfest`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 90 * 60_000))}`,
    `SUMMARY:${esc(`${item.title} — ${festival.name}`)}`,
    `LOCATION:${esc([item.venue, festival.city].filter(Boolean).join(', '))}`,
    ...(item.description ? [`DESCRIPTION:${esc(item.description)}`] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'kazfilmfest.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ScheduleClient({ festivals }: { festivals: Festival[] }) {
  const { t, lang } = useLang()
  const [active, setActive] = useState('all')
  const shown = active === 'all' ? festivals : festivals.filter(f => f.slug === active)
  const dayLabel = (date: string) => new Date(date).toLocaleDateString(LOCALES[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8">
        <h1 className="section-title mb-2">{t('scheduleTitle')}</h1>
        <p className="text-[var(--muted)]">{t('scheduleDesc')}</p>
      </div>

      {festivals.length === 0 && (
        <div className="card p-8 text-center">
          <Calendar size={32} className="mx-auto text-[var(--muted)] mb-3" aria-hidden />
          <p className="mb-4">{t('schedEmpty')}</p>
          <Link href="/festivals" className="btn-outline">{t('allFestivals')}</Link>
        </div>
      )}

      {festivals.length > 1 && (
        <div className="flex gap-2 flex-wrap mb-8">
          {[{ slug: 'all', name: t('schedAllFestivals') }, ...festivals].map(f => (
            <button key={f.slug} onClick={() => setActive(f.slug)} aria-pressed={active === f.slug} className={`tab-item ${active === f.slug ? 'active' : ''}`}>{f.name}</button>
          ))}
        </div>
      )}

      {shown.map(fest => (
        <section key={fest.slug} className="mb-10">
          <h2 className="font-display text-xl font-bold mb-4"><Link href={`/festivals/${fest.slug}`} className="hover:underline">{fest.name}</Link></h2>
          {Array.from(new Set(fest.schedule.map(i => i.date))).map(date => (
            <div key={date} className="mb-6">
              <h3 className="flex items-center gap-2 mb-3 text-sm font-semibold"><Calendar size={14} className="text-[var(--muted)]" aria-hidden />{dayLabel(date)}</h3>
              <div className="space-y-2 ml-4 border-l-2 border-[var(--border)] pl-4">
                {fest.schedule.filter(i => i.date === date).map(item => {
                  const style = item.type ? TYPE_STYLE[item.type] : undefined
                  const Icon = style?.icon
                  return (
                    <div key={item.id} className="card p-4 flex items-start gap-3">
                      <span className="flex items-center gap-1 min-w-[52px] text-xs font-mono font-semibold"><Clock size={11} className="text-[var(--muted)]" aria-hidden />{item.time}</span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm leading-snug">{item.title}</h4>
                        {item.description && <p className="text-xs text-[var(--muted)] mt-1">{item.description}</p>}
                        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                          {item.venue && <span className="flex items-center gap-1 text-xs text-[var(--muted)]"><MapPin size={10} aria-hidden />{item.venue}</span>}
                          {style && Icon && <span className={style.cls}><Icon size={9} className="mr-1" aria-hidden />{t(`schedType_${item.type}` as any)}</span>}
                        </div>
                        <button onClick={() => downloadIcs(item, fest)} className="mt-2 flex items-center gap-1 text-xs text-brand-600 hover:underline"><CalendarPlus size={12} aria-hidden />{t('schedAdd')}</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      ))}

      <div className="mt-6 pt-6 border-t border-[var(--border)]">
        <ShareButtons title={t('schedShareTitle')} />
      </div>
    </div>
  )
}
