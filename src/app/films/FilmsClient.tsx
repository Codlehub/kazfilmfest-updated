'use client'
import { useState } from 'react'
import { Star, Play, Award, Globe, X } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const TRAILERS: Record<string, string> = {
  'f-auru':     'SFwCm8vpdbM',
  'f-zone':     'jQhSA9ViC9k',
  'f-anatomy':  'cDtaI3KFumsk',
  'f-triangle': 'AJq2TZYuPjI',
  'f-para':     'wrkw672FHKc',
  'f-aika':     'OcLDiP_SwZI',
  'f-parasite': 'w9OFMPeZAMk',
  'f-tulpan':   'MpMlC37VIMQs',
}

interface Film {
  id: string
  title: string
  titleKz: string | null
  director: string
  year: number
  duration: number | null
  genre: string[]
  country: string[]
  synopsis: string | null
  poster: string | null
  trailer: string | null
  awards: string[]
  isKazakh: boolean
  avgRating?: number
}

// ─── Trailer Modal ────────────────────────────────────────────
function TrailerModal({ film, onClose }: { film: Film; onClose: () => void }) {
  const { t } = useLang()
  const videoId = TRAILERS[film.id]

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fadeIn"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-3xl animate-scale-in">
        <div className="flex items-center justify-between mb-3">
          <p className="text-white font-semibold truncate">{film.title} — {t('filmsTrailerTitle')}</p>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors shrink-0"
          >
            <X size={16}/>
          </button>
        </div>
        {videoId ? (
          <div className="aspect-video rounded-2xl overflow-hidden">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="aspect-video rounded-2xl bg-neutral-900 flex items-center justify-center">
            <p className="text-white/60 text-sm">{t('filmsTrailerUnavailable')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function FilmsClient({ films: dbFilms }: { films: Film[] }) {
  const { t, lang } = useLang()

  const allFilms: Film[] = dbFilms?.map(f => ({
    ...f,
    avgRating: (f as any).ratings?.length
      ? (f as any).ratings.reduce((a: number, r: any) => a + r.score, 0) / (f as any).ratings.length
      : 4.0,
  })) || []

  const [filter, setFilter] = useState<'all' | 'kz'>('all')
  const [sort, setSort] = useState<'year' | 'rating' | 'title'>('year')
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null)
  const [trailerFilm, setTrailerFilm] = useState<Film | null>(null)
  const [userRatings, setUserRatings] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')

  const getLocalizedData = (film: Film) => {
    if (lang === 'kz') {
      return {
        title: film.titleKz || film.title,
        synopsis: film.synopsis || '',
        director: film.director,
        country: film.country,
        genre: film.genre,
      }
    }
    return {
      title: film.title,
      synopsis: film.synopsis || '',
      director: film.director,
      country: film.country,
      genre: film.genre,
    }
  }

  const filtered = allFilms
    .filter(f => filter === 'all' || f.isKazakh)
    .filter(f => {
      if (!search) return true
      const searchLower = search.toLowerCase()
      const local = getLocalizedData(f)
      return (
        local.title.toLowerCase().includes(searchLower) ||
        local.director.toLowerCase().includes(searchLower) ||
        local.genre.some(g => g.toLowerCase().includes(searchLower))
      )
    })
    .sort((a, b) => {
      if (sort === 'year') return b.year - a.year
      if (sort === 'rating') return (b.avgRating || 0) - (a.avgRating || 0)
      return getLocalizedData(a).title.localeCompare(getLocalizedData(b).title)
    })

  const rateFilm = (filmId: string, score: number) => {
    setUserRatings(prev => ({ ...prev, [filmId]: score }))
    toast.success(t('filmsRatingSaved')?.replace('{{score}}', String(score)) || `Оценка ${score} сохранена!`)
  }

  const hasTrailer = (film: Film) => !!TRAILERS[film.id]

  return (
    <div>
      <div className="mb-8">
        <h1 className="section-title mb-2">{t('films')}</h1>
        <p className="text-[var(--muted)]">{t('filmsPageDesc')}</p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fadeInUp">
        <div className="flex gap-1 bg-white border border-[var(--border)] rounded-xl p-1">
          <button
            onClick={() => setFilter('all')}
            className={`tab-item text-sm ${filter === 'all' ? 'active' : ''}`}
          >
            {t('allFilms')} ({allFilms.length})
          </button>
          <button
            onClick={() => setFilter('kz')}
            className={`tab-item text-sm ${filter === 'kz' ? 'active' : ''}`}
          >
            🇰🇿 {t('kazFilms')} ({allFilms.filter(f => f.isKazakh).length})
          </button>
        </div>

        <select
          value={sort}
          onChange={e => setSort(e.target.value as any)}
          className="select-base w-auto text-sm"
        >
          <option value="year">{t('sortNewest')}</option>
          <option value="rating">{t('sortRating')}</option>
          <option value="title">{t('filmsSortAZ')}</option>
        </select>

        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('search')}
          className="input-base w-auto flex-1 min-w-[160px] text-sm"
        />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--muted)]">
          <div className="text-4xl mb-3">🎬</div>
          <p>{t('filmsNotFound')}</p>
        </div>
      )}

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((film, i) => {
          const local = getLocalizedData(film)
          return (
            <div
              key={film.id}
              className={`card-hover overflow-hidden animate-fadeInUp stagger-${Math.min(i + 1, 6)}`}
            >
              <div
                className="h-52 overflow-hidden relative cursor-pointer group"
                onClick={() => setSelectedFilm(film)}
              >
                <img
                  src={film.poster || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&fit=crop'}
                  alt={local.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {hasTrailer(film) && (
                  <div
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center"
                    onClick={e => { e.stopPropagation(); setTrailerFilm(film) }}
                  >
                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 transform duration-200">
                      <Play size={18} className="text-dark ml-0.5" />
                    </div>
                  </div>
                )}
                {film.isKazakh && (
                  <span className="absolute top-2 left-2 badge bg-brand-500 text-white text-xs">🇰🇿 КЗ</span>
                )}
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <Star size={10} className="fill-amber-400 text-amber-400"/>
                  {(film.avgRating || 4.0).toFixed(1)}
                </div>
              </div>

              <div className="p-4 cursor-pointer" onClick={() => setSelectedFilm(film)}>
                <h3 className="font-display font-bold text-base leading-snug">{local.title}</h3>
                <p className="text-xs text-[var(--muted)] mb-2">
                  {t('filmsDirectorFull')}: {local.director} · {film.year}
                </p>
                <div className="flex flex-wrap gap-1 mb-2">
                  {local.genre.slice(0, 2).map(g => (
                    <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                  ))}
                </div>
                <p className="text-xs text-[var(--muted)] line-clamp-2">{local.synopsis}</p>
              </div>

              {hasTrailer(film) && (
                <div className="px-4 pb-4">
                  <button
                    onClick={() => setTrailerFilm(film)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-dark text-white text-xs font-semibold hover:bg-brand-500 transition-colors active:scale-95"
                  >
                    <Play size={13}/> {t('filmsWatchTrailer')}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Film Detail Modal */}
      {selectedFilm && (() => {
        const localModal = getLocalizedData(selectedFilm)
        return (
          <div
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
            onClick={e => e.target === e.currentTarget && setSelectedFilm(null)}
          >
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
              <div className="relative h-56 overflow-hidden rounded-t-2xl">
                <img src={selectedFilm.poster || ''} alt={localModal.title} className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedFilm(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X size={16}/>
                </button>
                {selectedFilm.isKazakh && (
                  <span className="absolute top-3 left-3 badge bg-brand-500 text-white">🇰🇿 {t('filterKaz')}</span>
                )}
              </div>

              <div className="p-6">
                <h2 className="font-display text-2xl font-bold mb-3">{localModal.title}</h2>

                <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-neutral-800">
                  <div><span className="text-[var(--muted)]">{t('filmsDirectorFull')}: </span><span className="font-medium">{localModal.director}</span></div>
                  <div><span className="text-[var(--muted)]">{t('filmsYear')}: </span><span className="font-medium">{selectedFilm.year}</span></div>
                  {selectedFilm.duration && (
                    <div><span className="text-[var(--muted)]">{t('fieldDuration')}: </span><span className="font-medium">{selectedFilm.duration} {t('appMin')}</span></div>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="text-[var(--muted)]">{t('filmsRating')}: </span>
                    <Star size={13} className="fill-amber-400 text-amber-400 ml-1"/>
                    <span className="font-bold">{(selectedFilm.avgRating || 4.0).toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex gap-1 flex-wrap mb-4">
                  {localModal.genre.map(g => (
                    <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                  ))}
                  {localModal.country.map(c => (
                    <span key={c} className="badge bg-blue-50 text-blue-700 text-xs flex items-center gap-1">
                      <Globe size={9}/>{c}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">{localModal.synopsis}</p>

                {selectedFilm.awards && selectedFilm.awards.length > 0 && (
                  <div className="bg-amber-50 rounded-xl p-3 mb-4">
                    <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
                      <Award size={11}/>{t('filmsAwards')}
                    </p>
                    {selectedFilm.awards.map(a => (
                      <p key={a} className="text-xs text-amber-800">🏆 {a}</p>
                    ))}
                  </div>
                )}

                <div className="border-t border-[var(--border)] pt-4 mb-4">
                  <p className="text-sm font-medium mb-2 text-neutral-800">{t('filmsYourRating')}</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button
                        key={s}
                        onClick={() => rateFilm(selectedFilm.id, s)}
                        className="transition-transform hover:scale-125 active:scale-95"
                      >
                        <Star
                          size={28}
                          className={`transition-colors ${
                            (userRatings[selectedFilm.id] || 0) >= s ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {hasTrailer(selectedFilm) && (
                    <button
                      onClick={() => { setSelectedFilm(null); setTrailerFilm(selectedFilm) }}
                      className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors"
                    >
                      <Play size={14}/>{t('filmsWatchTrailer')}
                    </button>
                  )}
                </div>

                <ShareButtons title={`${localModal.title} — KazFilmFest`}/>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Trailer Modal */}
      {trailerFilm && (
        <TrailerModal film={trailerFilm} onClose={() => setTrailerFilm(null)}/>
      )}
    </div>
  )
}
