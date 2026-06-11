import { prisma } from '@/lib/prisma'
import { MapClient } from './MapClient'

export const revalidate = 0
export const metadata = { title: 'Карта фестивалей — KazFilmFest' }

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
