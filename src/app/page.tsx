// src/app/page.tsx
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { daysUntil, formatDateShort, MONTHS_RU } from '@/lib/utils'
import { FestivalCard } from '@/components/festivals/FestivalCard'
import { CountdownSection } from '@/components/festivals/CountdownSection'
import { KazakhstanMap } from '@/components/festivals/KazakhstanMap'
import { ArrowRight, Film, Globe, Users, TrendingUp } from 'lucide-react'

async function getData() {
  const [festivals, filmsCount, applicationsCount] = await Promise.all([
    prisma.festival.findMany({
      orderBy: { month: 'asc' },
      include: { _count: { select: { applications: true, favorites: true } } },
    }).catch(() => []),
    prisma.film.count().catch(() => 0),
    prisma.application.count().catch(() => 0),
  ])
  return { festivals, filmsCount, applicationsCount }
}

export default async function HomePage() {
  const { festivals, filmsCount, applicationsCount } = await getData()

  const nextFestival = festivals.find(f => f.startDate && daysUntil(f.startDate) > 0)
  const featuredFestivals = festivals.filter(f => f.isFeatured)
  const upcomingFestivals = festivals.filter(f => f.startDate && daysUntil(f.startDate) > 0)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,1) 40px, rgba(255,255,255,1) 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,1) 40px, rgba(255,255,255,1) 41px)' }} />
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-700/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
              Казахстан · Кино · Культурная дипломатия
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6 tracking-tight">
              Единая платформа<br />
              <span className="text-brand-400">кинофестивалей</span><br />
              Казахстана
            </h1>
            <p className="text-lg text-white/60 mb-8 leading-relaxed max-w-xl">
              Участие, онлайн-трансляции, AI-подбор фестивалей, рейтинги фильмов и поддержка авторов — всё в одном месте.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/festivals" className="btn-primary">
                Смотреть фестивали <ArrowRight size={16} />
              </Link>
              <Link href="/apply" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all">
                Подать заявку
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14">
            {[
              { icon: Film, value: `${festivals.length}`, label: 'Фестивалей' },
              { icon: TrendingUp, value: '93%', label: 'Верят в роль кино в имидже страны' },
              { icon: Globe, value: '22.5B', label: 'KZT бокс-офис 2024' },
              { icon: Users, value: `${applicationsCount}+`, label: 'Заявок подано' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Icon size={18} className="text-brand-400 mb-2" />
                <div className="font-display text-2xl font-bold">{value}</div>
                <div className="text-xs text-white/40 mt-1 leading-snug">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countdown */}
      {nextFestival && (
        <CountdownSection festival={nextFestival} />
      )}

      {/* Featured Festivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="section-title mb-1">Главные фестивали</h2>
            <p className="text-sm text-[var(--muted)]">Флагманские мероприятия казахстанского кино</p>
          </div>
          <Link href="/festivals" className="text-sm text-brand-500 font-medium hover:text-brand-700 flex items-center gap-1">
            Все фестивали <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(featuredFestivals.length ? featuredFestivals : festivals).slice(0, 3).map(f => (
            <FestivalCard key={f.id} festival={f} />
          ))}
        </div>
      </section>

      {/* Map */}
      <section className="bg-white border-y border-[var(--border)] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <h2 className="section-title mb-1">Фестивали на карте</h2>
              <p className="text-sm text-[var(--muted)]">Кинофестивали во всех городах Казахстана</p>
            </div>
            <Link href="/map" className="text-sm text-brand-500 font-medium hover:text-brand-700 flex items-center gap-1">
              Открыть карту <ArrowRight size={14} />
            </Link>
          </div>
          <KazakhstanMap festivals={festivals.map(f => ({ id: f.id, name: f.name, city: f.city, lat: f.lat, lng: f.lng, slug: f.slug, month: f.month, type: f.type }))} />
        </div>
      </section>

      {/* Upcoming */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="section-title mb-1">Ближайшие фестивали</h2>
            <p className="text-sm text-[var(--muted)]">Успейте подать заявку</p>
          </div>
        </div>
        <div className="space-y-3">
          {(upcomingFestivals.length ? upcomingFestivals : festivals).slice(0, 5).map(f => (
            <Link
              key={f.id}
              href={`/festivals/${f.slug}`}
              className="flex items-center gap-4 bg-white border border-[var(--border)] rounded-2xl px-5 py-4 hover:border-brand-200 hover:shadow-sm transition-all group"
            >
              <div className="w-14 text-center">
                <div className="text-xl font-display font-bold text-brand-500">{f.startDate ? new Date(f.startDate).getDate() : '—'}</div>
                <div className="text-xs text-[var(--muted)]">{MONTHS_RU[f.month].slice(0,3)}</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{f.name}</div>
                <div className="text-xs text-[var(--muted)]">📍 {f.city}</div>
              </div>
              {f.deadline && daysUntil(f.deadline) > 0 && (
                <div className="countdown-pill hidden sm:flex">
                  {daysUntil(f.deadline)} дн. до дедлайна
                </div>
              )}
              <ArrowRight size={16} className="text-[var(--muted)] group-hover:text-brand-500 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* AI CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-dark rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="relative max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold mb-4">
              ✨ AI-ассистент
            </div>
            <h2 className="font-display text-3xl font-bold text-white mb-3">
              Подберём фестиваль под ваш фильм
            </h2>
            <p className="text-white/50 mb-6">
              Опишите свой фильм — AI-ассистент найдёт подходящие фестивали и поможет составить заявку.
            </p>
            <button
              onClick={() => (window as any).__openChat?.()}
              className="btn-primary"
            >
              Спросить AI-ассистента <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
