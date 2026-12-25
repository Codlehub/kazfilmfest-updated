import { prisma } from '@/lib/prisma'
import { MapClient } from './MapClient'
import { pageMeta } from '@/lib/site'

export const revalidate = 0
export const metadata = pageMeta('Карта фестивалей', 'Кинофестивали Казахстана на карте: Алматы, Астана, Шымкент и другие города.')

export default async function MapPage() {
  const festivals = await prisma.festival.findMany({
    select: {
      slug: true,
      name: true,
      nameKz: true,
      city: true,
      lat: true,
      lng: true,
      month: true,
      type: true,
    },
    orderBy: { month: 'asc' },
  }).catch(() => [])

  return <MapClient festivals={festivals} />
}
