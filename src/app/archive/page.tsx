// src/app/archive/page.tsx
import { prisma } from '@/lib/prisma'

export const metadata = { title: 'Архив — KazFilmFest' }

export default async function ArchivePage() {
  const [archive, festivals] = await Promise.all([
    prisma.archiveEntry.findMany({ orderBy: [{ year: 'desc' }, { festivalId: 'asc' }] }).catch(() => []),
    prisma.festival.findMany({ select: { id: true, name: true } }).catch(() => []),
  ])

  const festMap = Object.fromEntries(festivals.map(f => [f.id, f.name]))
  const years = [...new Set(archive.map(a => a.year))].sort((a, b) => b - a)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Архив победителей</h1>
      <p className="text-[var(--muted)] mb-8">История наград казахстанских кинофестивалей</p>

      {years.length === 0 ? (
        <div className="text-center py-16 text-[var(--muted)]">
          <p className="text-4xl mb-3">🏆</p>
          <p>Архив пока пуст. Добавьте данные через seeding или панель администратора.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {years.map(year => (
            <div key={year}>
              <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-3">
                {year}
                <span className="h-px flex-1 bg-[var(--border)]" />
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {archive.filter(a => a.year === year).map(entry => (
                  <div key={entry.id} className="card p-4">
                    <div className="text-xs text-[var(--muted)] mb-1">{festMap[entry.festivalId] || 'Фестиваль'}</div>
                    <div className="badge bg-amber-50 text-amber-700 mb-2">{entry.category}</div>
                    <div className="font-display font-bold">{entry.film}</div>
                    <div className="text-sm text-[var(--muted)]">реж. {entry.director}</div>
                    <div className="text-xs text-brand-500 mt-1">🏆 {entry.winner}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
