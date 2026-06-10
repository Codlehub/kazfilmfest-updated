import { prisma } from '@/lib/prisma'
import { FestivalsClient } from './FestivalsClient'

export const revalidate = 0
export const metadata = { title: 'Фестивали — KazFilmFest' }

export default async function FestivalsPage() {
  const festivals = await prisma.festival.findMany({
    orderBy: { month: 'asc' },
    include: { _count: { select: { applications: true, favorites: true } } },
  }).catch(() => [])
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <FestivalsClient festivals={festivals} />
    </div>
  )
}
