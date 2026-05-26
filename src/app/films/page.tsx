// src/app/films/page.tsx
import { prisma } from '@/lib/prisma'
import { FilmsClient } from './FilmsClient'

export const metadata = { title: 'Фильмы — KazFilmFest' }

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
      <div className="mb-8">
        <h1 className="section-title mb-2">Фильмы</h1>
        <p className="text-[var(--muted)]">Казахстанское кино и фестивальные программы</p>
      </div>
      <FilmsClient films={films} />
    </div>
  )
}
