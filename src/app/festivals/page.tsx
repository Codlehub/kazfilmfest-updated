import { prisma } from '@/lib/prisma'
import { sortFestivals } from '@/lib/utils'
import { FestivalsClient } from './FestivalsClient'
import { pageMeta } from '@/lib/site'

export const revalidate = 0
export const metadata = pageMeta('Фестивали', 'Все кинофестивали Казахстана: даты, города, жанры и дедлайны подачи заявок.')

export default async function FestivalsPage() {
  const festivals = await prisma.festival.findMany({
    include: { _count: { select: { applications: true, favorites: true } } },
  }).catch(() => [])
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <FestivalsClient festivals={sortFestivals(festivals)} />
    </div>
  )
}
