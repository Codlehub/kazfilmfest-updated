// src/app/films/page.tsx
import { prisma } from '@/lib/prisma'
import { FilmsClient } from './FilmsClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('Фильмы', 'Фильмы казахстанских и международных фестивалей: трейлеры, награды и оценки зрителей.')

// Раз в час подтягиваем новые фильмы; после новой оценки страница обновляется сразу
export const revalidate = 3600

export default async function FilmsPage() {
  const films = await prisma.film.findMany({
    orderBy: { year: 'desc' },
    include: {
      ratings: { select: { score: true } },
      festivals: { include: { festival: { select: { name: true, slug: true } } }, take: 3 },
    },
  }).catch(() => [])

   return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <FilmsClient films={films} />
    </div>
  )
}
