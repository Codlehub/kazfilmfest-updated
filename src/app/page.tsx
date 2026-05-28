import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { daysUntil, formatDateShort, MONTHS_RU } from '@/lib/utils'
import { FestivalCard } from '@/components/festivals/FestivalCard'
import { CountdownSection } from '@/components/festivals/CountdownSection'
import { ArrowRight, Film, Globe, Users, TrendingUp, Calendar, Play, Award, Zap } from 'lucide-react'

async function getData() {
  const [festivals, applicationsCount] = await Promise.all([
    prisma.festival.findMany({
      orderBy: { month: 'asc' },
      include: { _count: { select: { applications: true, favorites: true } } },
    }).catch(() => []),
    prisma.application.count().catch(() => 0),
  ])
  return { festivals, applicationsCount }
}

export default async function HomePage() {
  const { festivals, applicationsCount } = await getData()
  const featuredFestivals = festivals.filter(f => f.isFeatured)
  const nextFestival = festivals.find(f => f.startDate && daysUntil(f.startDate) > 0)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 40px,rgba(255,255,255,1) 40px,rgba(255,255,255,1) 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,rgba(255,255,255,1) 40px,rgba(255,255,255,1) 41px)' }}/>
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl animate-float"/>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-700/10 rounded-full blur-3xl"/>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-6 animate-fadeInUp">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"/>
              Казахстан · Кино · Культурная дипломатия
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6 tracking-tight animate-fadeInUp stagger-1">
              Единая платформа<br/>
              <span className="text-brand-400">кинофестивалей</span><br/>
              Казахстана
            </h1>
            <p className="text-lg text-white/60 mb-8 leading-relaxed max-w-xl animate-fadeInUp stagger-2">
              Участие, онлайн-трансляции, AI-подбор фестивалей, рейтинги фильмов и поддержка авторов — всё в одном месте.
            </p>
            <div className="flex flex-wrap gap-3 animate-fadeInUp stagger-3">
              <Link href="/festivals" className="btn-primary">
                Смотреть фестивали <ArrowRight size={16}/>
              </Link>
              <Link href="/apply" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all">
                Подать заявку
              </Link>
              <Link href="/online" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-400/30 text-sm font-semibold hover:bg-red-500/30 transition-all">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"/>LIVE трансляции
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14 animate-fadeInUp stagger-4">
            {[
              { icon: Film, value: `${festivals.length || 5}`, label: 'Фестивалей' },
              { icon: TrendingUp, value: '93%', label: 'Верят в роль кино в имидже страны' },
              { icon: Globe, value: '22.5B', label: 'KZT бокс-офис 2024' },
              { icon: Users, value: `${applicationsCount || 347}+`, label: 'Заявок подано' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/8 transition-colors">
                <Icon size={18} className="text-brand-400 mb-2"/>
                <div className="font-display text-2xl font-bold">{value}</div>
                <div className="text-xs text-white/40 mt-1 leading-snug">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countdown */}
      {nextFestival && (
        <section className="bg-brand-500 text-white py-4">
          <CountdownSection festival={nextFestival}/>
        </section>
      )}

      {/* Featured Festivals */}
      {featuredFestivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="badge bg-brand-100 text-brand-700 mb-2">Флагманы 2025</div>
              <h2 className="section-title">Главные фестивали</h2>
              <p className="text-[var(--muted)] mt-1">Флагманские мероприятия казахстанского кино</p>
            </div>
            <Link href="/festivals" className="btn-outline hidden sm:flex">Все фестивали <ArrowRight size={14}/></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredFestivals.slice(0, 3).map((f, i) => (
              <div key={f.id} className={`animate-fadeInUp stagger-${i+1}`}>
                <FestivalCard festival={f} applicationsCount={f._count.applications} favoritesCount={f._count.favorites}/>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick links */}
      <section className="bg-[var(--surface)] border-y border-[var(--border)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="section-title text-center mb-8">Что вы хотите сделать?</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Film, label: 'Подать фильм', href: '/apply', color: 'bg-brand-50 text-brand-600 border-brand-200', desc: 'Заявка режиссёра' },
              { icon: Play, label: 'Смотреть онлайн', href: '/online', color: 'bg-red-50 text-red-600 border-red-200', desc: 'Трансляции и архив' },
              { icon: Calendar, label: 'Купить билет', href: '/tickets', color: 'bg-amber-50 text-amber-600 border-amber-200', desc: 'Посетить фестиваль' },
              { icon: Award, label: 'Питчинг', href: '/industry', color: 'bg-violet-50 text-violet-600 border-violet-200', desc: 'Для авторов' },
            ].map(({icon:Icon,label,href,color,desc}) => (
              <Link key={href} href={href} className={`card border ${color.split(' ')[2]} p-5 text-center hover:-translate-y-1 transition-transform`}>
                <div className={`w-12 h-12 rounded-2xl ${color.split(' ')[0]} flex items-center justify-center mx-auto mb-3`}>
                  <Icon size={22} className={color.split(' ')[1]}/>
                </div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-[var(--muted)] mt-0.5">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* All festivals list */}
      {festivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex items-end justify-between mb-8">
            <h2 className="section-title">Все фестивали 2025</h2>
            <Link href="/festivals" className="btn-outline hidden sm:flex">Смотреть все <ArrowRight size={14}/></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {festivals.map((f, i) => (
              <div key={f.id} className={`animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
                <FestivalCard festival={f} applicationsCount={f._count.applications} favoritesCount={f._count.favorites}/>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-dark text-white py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Zap size={32} className="text-brand-400 mx-auto mb-4 animate-float"/>
          <h2 className="font-display text-3xl font-bold mb-3">Готовы участвовать?</h2>
          <p className="text-white/60 mb-8">Подайте заявку на ближайший фестиваль или зарегистрируйтесь для онлайн-показов</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/apply" className="btn-primary">Подать заявку</Link>
            <Link href="/auth/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all">
              Создать аккаунт
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
