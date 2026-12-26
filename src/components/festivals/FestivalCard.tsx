'use client'
// src/components/festivals/FestivalCard.tsx
import Link from 'next/link'
import { acceptsApplications, daysToDeadline, deadlineLabel, formatDate, isFestivalPast } from '@/lib/utils'
import { useLang } from '@/lib/i18n'
import { MapPin, Calendar, Globe, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPE_BADGES: Record<string, { label: string; cls: string }> = {
  INTERNATIONAL: { label: 'Международный', cls: 'badge-intl' },
  NATIONAL: { label: 'Национальный', cls: 'badge bg-gray-100 text-gray-700' },
  ECOLOGICAL: { label: 'Экологический', cls: 'badge-eco' },
  YOUTH: { label: 'Молодёжный', cls: 'badge-youth' },
  URBAN: { label: 'Городской', cls: 'badge-urban' },
  ONLINE: { label: 'Онлайн', cls: 'badge-online' },
}

const COLORS = ['#D85A30', '#0C447C', '#085041', '#633806', '#3C3489']

interface Props {
  festival: {
    id: string
    slug: string
    name: string
    description: string
    city: string
    month: number
    startDate?: Date | null
    endDate?: Date | null
    deadline?: Date | null
    type: string
    isOnline: boolean
    isFeatured: boolean
    coverImage?: string | null
    genre: string[]
    _count?: { applications: number; favorites: number }
  }
}

export function FestivalCard({ festival: f }: Props) {
  const { t } = useLang()
  const badge = TYPE_BADGES[f.type] || TYPE_BADGES.NATIONAL
  const past = isFestivalPast(f)
  const open = acceptsApplications(f)
  const colorIdx = f.name.charCodeAt(0) % COLORS.length
  const color = COLORS[colorIdx]

  return (
    <Link
      href={`/festivals/${f.slug}`}
      className={cn('card p-5 flex flex-col group cursor-pointer', f.isFeatured && 'ring-2 ring-brand-500')}
    >
      {/* Обложка, а пока её нет — цветная полоса */}
      {f.coverImage
        ? <img src={f.coverImage} alt="" loading="lazy" className="-mx-5 -mt-5 mb-4 w-[calc(100%+2.5rem)] max-w-none aspect-[16/9] object-cover rounded-t-2xl" />
        : <div className="h-1 rounded-full mb-4" style={{ background: color }} />}

      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={badge.cls}>{badge.label}</span>
        <div className="flex items-center gap-1.5">
          {past && <span className="badge bg-gray-100 text-gray-700">{t('festivalPast')}</span>}
          {f.isFeatured && <span className="badge bg-brand-600 text-white">★ Главный</span>}
        </div>
      </div>

      <h3 className="font-display font-bold text-lg leading-tight mb-2 group-hover:text-brand-500 transition-colors">
        {f.name}
      </h3>
      <div className="mb-4 flex-1"><p className="text-sm text-[var(--muted)] line-clamp-2">{f.description}</p></div>

      <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)] mb-3">
        <span className="flex items-center gap-1"><MapPin size={11} /> {f.city}</span>
        <span className="flex items-center gap-1"><Calendar size={11} />
          {f.startDate ? formatDate(f.startDate) : `Месяц ${f.month}`}
        </span>
        {f.isOnline && <span className="flex items-center gap-1"><Globe size={11} /> Онлайн</span>}
      </div>

      {f.genre.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {f.genre.slice(0, 3).map(g => (
            <span key={g} className="px-2 py-0.5 text-xs rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]">{g}</span>
          ))}
        </div>
      )}

      {!past && f.deadline && (
        <div className="flex items-center gap-1.5 mt-auto pt-3 border-t border-[var(--border)]">
          <Clock size={12} className={open ? 'text-brand-500' : 'text-[var(--muted)]'} />
          <span className={cn('text-xs font-semibold', open ? 'text-brand-600' : 'text-[var(--muted)]')}>
            {open ? deadlineLabel(daysToDeadline(f.deadline)) : 'Приём заявок закрыт'}
          </span>
        </div>
      )}
    </Link>
  )
}
