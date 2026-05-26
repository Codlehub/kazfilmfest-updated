'use client'
// src/app/films/FilmsClient.tsx
import { useState, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Star, Search, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

function StarRating({ filmId, initial = 0 }: { filmId: string; initial?: number }) {
  const { data: session } = useSession()
  const [rating, setRating] = useState(initial)
  const [hover, setHover] = useState(0)
  const [saving, setSaving] = useState(false)

  const rate = async (score: number) => {
    if (!session) { toast.error('Войдите, чтобы оценить'); return }
    setSaving(true)
    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filmId, score }),
    })
    if (res.ok) { setRating(score); toast.success('Оценка сохранена') }
    setSaving(false)
  }

  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <button
          key={s}
          onClick={() => rate(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          disabled={saving}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={14}
            className={s <= (hover || rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
          />
        </button>
      ))}
    </div>
  )
}

interface Props { films: any[] }

export function FilmsClient({ films }: Props) {
  const [search, setSearch] = useState('')
  const [kzOnly, setKzOnly] = useState(false)

  const filtered = useMemo(() => films.filter(f => {
    if (kzOnly && !f.isKazakh) return false
    if (search && !f.title.toLowerCase().includes(search.toLowerCase()) && !f.director.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [films, search, kzOnly])

  return (
    <div>
      {/* Filters */}
      <div className="bg-white border border-[var(--border)] rounded-2xl p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-48 bg-surface rounded-xl px-3 py-2">
          <Search size={16} className="text-[var(--muted)] shrink-0" />
          <input
            type="text"
            placeholder="Поиск по фильму или режиссёру..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none flex-1 placeholder:text-[var(--muted)]"
          />
        </div>
        <button
          onClick={() => setKzOnly(!kzOnly)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
            kzOnly ? 'bg-brand-500 text-white border-brand-500' : 'border-[var(--border)] text-[var(--muted)] hover:text-dark'
          }`}
        >
          🇰🇿 Казахстанские
        </button>
        <span className="text-xs text-[var(--muted)]">{filtered.length} фильмов</span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(film => {
          const avgRating = film.ratings?.length
            ? (film.ratings.reduce((s: number, r: any) => s + r.score, 0) / film.ratings.length).toFixed(1)
            : null

          return (
            <div key={film.id} className="card overflow-hidden flex flex-col">
              {/* Poster placeholder */}
              <div className="h-36 bg-gradient-to-br from-dark to-gray-800 flex items-center justify-center text-4xl relative">
                🎬
                {film.isKazakh && (
                  <span className="absolute top-2 right-2 text-xs bg-brand-500 text-white px-2 py-0.5 rounded-full">🇰🇿 KZ</span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex flex-wrap gap-1 mb-2">
                  {film.genre.slice(0, 2).map((g: string) => (
                    <span key={g} className="badge bg-surface border border-[var(--border)] text-[var(--muted)]">{g}</span>
                  ))}
                </div>
                <h3 className="font-display font-bold text-sm leading-snug mb-1">{film.title}</h3>
                <p className="text-xs text-[var(--muted)] mb-1">{film.director} · {film.year}</p>
                {film.duration && <p className="text-xs text-[var(--muted)] mb-2">{film.duration} мин</p>}

                {film.awards?.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 mb-2">
                    <p className="text-xs text-amber-700">🏆 {film.awards[0]}</p>
                  </div>
                )}

                {film.synopsis && (
                  <p className="text-xs text-[var(--muted)] line-clamp-2 mb-3 flex-1">{film.synopsis}</p>
                )}

                <div className="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border)]">
                  <StarRating filmId={film.id} />
                  {avgRating && (
                    <span className="text-xs font-semibold text-amber-600">★ {avgRating}</span>
                  )}
                </div>

                {film.festivals?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {film.festivals.map((ff: any) => (
                      <Link key={ff.id} href={`/festivals/${ff.festival.slug}`}
                        className="text-xs text-brand-500 hover:underline">
                        {ff.festival.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--muted)]">
          <p className="text-4xl mb-3">🎥</p>
          <p className="font-semibold">Фильмы не найдены</p>
        </div>
      )}
    </div>
  )
}
