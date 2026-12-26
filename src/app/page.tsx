import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { daysUntil, sortFestivals } from '@/lib/utils'
import { FestivalCard } from '@/components/festivals/FestivalCard'
import { CountdownSection } from '@/components/festivals/CountdownSection'
import { HeroText, FeaturedHeader, QuickLinks, AllFestivalsHeader, HomeCTA } from '@/components/home/HomeClient'

// Раз в час: отсчёт до ближайшего фестиваля и порядок карточек не застывают на дате деплоя
export const revalidate = 3600

async function getData() {
  const [festivals, applicationsCount] = await Promise.all([
    prisma.festival.findMany({
      include: { _count: { select: { applications: true, favorites: true } } },
    }).catch(() => []),
    prisma.application.count().catch(() => 0),
  ])
  return { festivals: sortFestivals(festivals), applicationsCount }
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
            <HeroText festivalsCount={festivals.length} applicationsCount={applicationsCount} />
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
          <FeaturedHeader />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredFestivals.slice(0, 3).map((f, i) => (
              <div key={f.id} className={`animate-fadeInUp stagger-${i + 1}`}>
                <FestivalCard festival={f} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick links */}
      <section className="bg-[var(--surface)] border-y border-[var(--border)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <QuickLinks />
        </div>
      </section>

      {/* All festivals */}
      {festivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <AllFestivalsHeader />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {festivals.map((f, i) => (
              <div key={f.id} className={`animate-fadeInUp stagger-${Math.min(i + 1, 6)}`}>
                <FestivalCard festival={f} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-dark text-white py-16">
        <HomeCTA />
      </section>
    </div>
  )
}
