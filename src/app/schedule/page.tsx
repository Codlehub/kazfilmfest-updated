// src/app/schedule/page.tsx
import { prisma } from '@/lib/prisma'
import { isFestivalPast, sortFestivals } from '@/lib/utils'
import { ScheduleClient } from './ScheduleClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('Расписание', 'Расписание показов, питчингов и мастер-классов кинофестивалей Казахстана.')

// Программу заполняют в редакторе фестиваля, после сохранения страница обновляется сразу.
// Раз в час уходят фестивали, которые закончились
export const revalidate = 3600

export default async function SchedulePage() {
  const festivals = await prisma.festival.findMany({
    where: { schedule: { some: {} } },
    include: { schedule: { orderBy: [{ date: 'asc' }, { time: 'asc' }] } },
  }).catch(() => [])

  return (
    <ScheduleClient festivals={sortFestivals(festivals.filter(f => !isFestivalPast(f))).map(f => ({
      slug: f.slug,
      name: f.name,
      city: f.city,
      schedule: f.schedule.map(({ id, date, time, title, description, venue, type }) => ({
        id, date: date.toISOString().slice(0, 10), time, title, description, venue, type,
      })),
    }))} />
  )
}
