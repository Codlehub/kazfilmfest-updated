// src/app/festivals/page.tsx
import { prisma } from '@/lib/prisma'
import { FestivalsClient } from './FestivalsClient'

export const metadata = { title: 'Фестивали — KazFilmFest' }

export default async function FestivalsPage() {
  const festivals = await prisma.festival.findMany({
    orderBy: { month: 'asc' },
    include: { _count: { select: { applications: true, favorites: true } } },
  }).catch(() => [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-2">Кинофестивали Казахстана</h1>
        <p className="text-[var(--muted)]">Все крупные кинофестивали — от международных до молодёжных</p>
      </div>
      <FestivalsClient festivals={festivals} />
    </div>
  )
}
