// src/app/industry/page.tsx
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import { Calendar, MapPin, Globe } from 'lucide-react'

export const metadata = { title: 'Индустрия — KazFilmFest' }

export default async function IndustryPage() {
  const events = await prisma.industryEvent.findMany({ orderBy: { date: 'asc' } }).catch(() => [])

  const TYPE_ICONS: Record<string, string> = {
    'Питчинг': '💼', 'Мастер-класс': '🎓', 'Воркшоп': '✏️', 'Копродукция': '🤝',
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-2">Индустрия</h1>
        <p className="text-[var(--muted)]">Питчинги, мастер-классы, воркшопы и копродукционные рынки</p>
      </div>

      {/* Promo banner */}
      <div className="bg-dark text-white rounded-2xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="relative">
          <div className="badge bg-brand-500 text-white mb-3">Казахстанский питчинг 2025</div>
          <h2 className="font-display text-2xl font-bold mb-2">Призовой фонд — 50M тенге</h2>
          <p className="text-white/60 mb-4 max-w-lg">Конкурс кинопроектов для независимых авторов. Победители получают финансирование и поддержку в продакшне.</p>
          <a href="/apply" className="btn-primary">Подать проект →</a>
        </div>
      </div>

      {/* Events */}
      <h2 className="font-display text-xl font-bold mb-4">Ближайшие события</h2>
      {events.length === 0 ? (
        <div className="text-center py-12 text-[var(--muted)]">
          <p className="text-4xl mb-3">🎓</p>
          <p>События появятся здесь</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map(event => (
            <div key={event.id} className="card p-5">
              <div className="text-2xl mb-3">{TYPE_ICONS[event.type] || '📅'}</div>
              <div className="badge bg-surface border border-[var(--border)] text-[var(--muted)] mb-2">{event.type}</div>
              <h3 className="font-semibold text-sm mb-2">{event.title}</h3>
              {event.description && <p className="text-xs text-[var(--muted)] mb-3 line-clamp-2">{event.description}</p>}
              <div className="space-y-1 text-xs text-[var(--muted)]">
                <div className="flex items-center gap-1"><Calendar size={11} /> {formatDate(event.date)}</div>
                {event.location && <div className="flex items-center gap-1"><MapPin size={11} /> {event.location}</div>}
                {event.isOnline && <div className="flex items-center gap-1"><Globe size={11} /> Онлайн</div>}
              </div>
              {event.link && (
                <a href={event.link} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-500 hover:underline mt-3 block">
                  Подробнее →
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
