// src/app/map/page.tsx
import { prisma } from '@/lib/prisma'
import { KazakhstanMap } from '@/components/festivals/KazakhstanMap'

export const metadata = { title: 'Карта фестивалей — KazFilmFest' }

export default async function MapPage() {
  const festivals = await prisma.festival.findMany({
    select: { id: true, name: true, city: true, lat: true, lng: true, slug: true, month: true, type: true },
    orderBy: { month: 'asc' },
  }).catch(() => [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Карта фестивалей</h1>
      <p className="text-[var(--muted)] mb-8">Кинофестивали на карте Казахстана</p>
      <KazakhstanMap festivals={festivals} />
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {festivals.map(f => (
          <a key={f.id} href={`/festivals/${f.slug}`}
            className="flex items-center gap-3 bg-white border border-[var(--border)] rounded-xl px-4 py-3 hover:border-brand-200 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs shrink-0">
              {f.name.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-semibold">{f.name}</div>
              <div className="text-xs text-[var(--muted)]">📍 {f.city}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
