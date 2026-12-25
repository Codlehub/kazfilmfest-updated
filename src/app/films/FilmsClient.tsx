'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Star, Play, Award, Globe, X } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const TRAILERS: Record<string, string> = {
  '89e7c186-d37b-4974-af2b-1eee52ebea76': 'SFwCm8vpdbM', // Ауру
  '6128f3a6-6201-4db9-9455-32a0bc5ab339': 'jQhSA9ViC9k', // Зона интересов
  'cc2d6202-ce8f-42ef-a660-d135424abece': 'cDtaI3KFumsk', // Анатомия падения
  '26d16525-6f51-4101-a532-24aff8a8b88a': 'AJq2TZYuPjI', // Треугольник печали
  '854bfcc0-0924-4467-a277-90ea5c67fbfd': 'wrkw672FHKc', // Паразиты
  '682cba86-6555-46c6-8110-519ce7029446': 'OcLDiP_SwZI', // Айка
  '33a82065-7bc9-48b6-b327-0080d7d87297': 'w9OFMPeZAMk', // Тюльпан
  '8ae6d05e-48d4-42ab-83cc-8693bb93570e': 'wrkw672FHKc&t=2s', // Паралимпиец
  '401a50e4-54d1-4e50-ae6e-50a51c04746e': '6BPKPb_RTwI', // Драйв Май кар
  '91454492-38f7-43a9-b3f8-bd88e2d7b9c4': 'DOlTmIhEsg0&t=1s', // Дюна
  '537b81e8-2a80-4ee7-b79b-3b16fa5f942f': '4gAD2UBE1rw', // Черный человек
  '35d7e84d-2fcd-4f06-9f27-aecd395331e9': 'UIxUNcqV0wo',
  '9a519d3f-2fd8-42c1-9df9-84ab154a93e5': '8JOTj_h59XE',
  '4713862d-0ef3-44be-951d-a6b0b5651a49': 'AaIc8hQsWu4',
  
  
  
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

export function FilmsClient({ films: dbFilms }: { films: Film[] }) {
  const { t, lang } = useLang()
  const { data: session } = useSession()

  // Без оценок рейтинга нет: показываем «—», а не выдуманное число
  const allFilms: Film[] = dbFilms?.map(f => ({
    ...f,
    avgRating: (f as any).ratings?.length
      ? (f as any).ratings.reduce((a: number, r: any) => a + r.score, 0) / (f as any).ratings.length
      : undefined,
  })) || []

  const [filter, setFilter] = useState<'all' | 'kz'>('all')
  const [sort, setSort] = useState<'year' | 'rating' | 'title'>('year')
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null)
  const [trailerFilm, setTrailerFilm] = useState<Film | null>(null)
  const [userRatings, setUserRatings] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!session) return
    fetch('/api/ratings')
      .then(r => r.json())
      .then(data => setUserRatings(data.ratings || {}))
      .catch(() => {})
  }, [session])

  const getLocalizedData = (film: Film) => {
    const getPart = (text: string | null, index: number): string => {
      if (!text) return ''
      const parts = text.split('|').map(p => p.trim())
      return parts[index] || parts[0] || ''
    }

    const localizedGenres = film.genre.map(g => getPart(g, lang === 'kz' ? 1 : lang === 'en' ? 2 : 0))

    if (lang === 'kz') {
      return {
        title: getPart(film.title, 1) || film.titleKz || film.title,
        director: getPart(film.director, 1),
        synopsis: getPart(film.synopsis, 1),
        genres: localizedGenres,
      }
    }

    if (lang === 'en') {
      return {
        title: getPart(film.title, 2) || film.title,
        director: getPart(film.director, 2),
        synopsis: getPart(film.synopsis, 2),
        genres: localizedGenres,
      }
    }

    return {
      title: getPart(film.title, 0),
      director: getPart(film.director, 0),
      synopsis: getPart(film.synopsis, 0),
      genres: localizedGenres,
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
        local.genres.some(g => g.toLowerCase().includes(searchLower))
      )
    })
    .sort((a, b) => {
      if (sort === 'year') return b.year - a.year
      if (sort === 'rating') return (b.avgRating || 0) - (a.avgRating || 0)
      
      const titleA = getLocalizedData(a).title
      const titleB = getLocalizedData(b).title
      return titleA.localeCompare(titleB)
    })

  const rateFilm = async (filmId: string, score: number) => {
    if (!session) { toast.error(t('filmsLoginToRate')); return }
    const previous = userRatings[filmId]
    setUserRatings(prev => ({ ...prev, [filmId]: score }))
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filmId, score }),
      })
      if (!res.ok) throw new Error()
      toast.success(t('filmsRatingSaved')?.replace('{{score}}', String(score)) || `Оценка ${score} сохранена!`)
    } catch {
      setUserRatings(prev => ({ ...prev, [filmId]: previous }))
      toast.error(t('filmsRatingError'))
    }
  }

  const hasTrailer = (film: Film) => !!TRAILERS[film.id]

  return (
    <div>
      <div className="mb-8">
        <h1 className="section-title mb-2">{t('films')}</h1>
        <p className="text-[var(--muted)]">{t('filmsPageDesc')}</p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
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
          aria-label={t('sortLabel')}
        >
          <option value="year">{t('sortNewest')}</option>
          <option value="rating">{t('sortRating')}</option>
          <option value="title">{t('filmsSortAZ') || 'По алфавиту'}</option>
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
          <p>{t('noResults') || 'Фильмы не найдены'}</p>
        </div>
      )}

      {/* Grid */}
      <h2 className="sr-only">{t('films')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((film, i) => {
          const local = getLocalizedData(film)
          return (
            <div 
              key={film.id} 
              className="card-hover overflow-hidden animate-fadeInUp"
              style={{ animationDelay: `${Math.min(i + 1, 6) * 0.05}s` }}
            >
              <div className="h-52 overflow-hidden relative cursor-pointer group" onClick={() => setSelectedFilm(film)}>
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
                  <span className="absolute top-2 left-2 badge bg-brand-600 text-white text-xs">🇰🇿 КЗ</span>
                )}
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <Star size={10} className="fill-amber-400 text-amber-400"/>
                  {film.avgRating ? film.avgRating.toFixed(1) : '—'}
                </div>
              </div>

              <div className="p-4 cursor-pointer flex flex-col justify-between h-[calc(100%-13rem)]" onClick={() => setSelectedFilm(film)}>
                <div>
                  <h3 className="font-display font-bold text-base leading-snug">{local.title}</h3>
                  <p className="text-xs text-[var(--muted)] mb-2">
                    {t('fieldName') || 'Режиссёр'}: {local.director} · {film.year}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {local.genres.slice(0, 2).map(g => (
                      <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--muted)] line-clamp-2 mb-3">{local.synopsis}</p>
                </div>
                
                {hasTrailer(film) && (
                  <button
                    onClick={e => { e.stopPropagation(); setTrailerFilm(film) }}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-dark text-white text-xs font-semibold hover:bg-brand-500 transition-colors active:scale-95 mt-auto"
                  >
                    <Play size={13}/> {t('watchNow') || 'Смотреть трейлер'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Film Detail Modal ("Подробнее") */}
      {selectedFilm && (() => {
        const localModal = getLocalizedData(selectedFilm)
        return (
          <div 
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
            onClick={() => setSelectedFilm(null)}
          >
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in" onClick={e => e.stopPropagation()}>
              {/* Постер сверху модального окна */}
              <div className="relative h-56 overflow-hidden rounded-t-2xl">
                <img 
                  src={selectedFilm.poster || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&fit=crop'} 
                  alt={localModal.title} 
                  className="w-full h-full object-cover" 
                />
                <button
                  onClick={() => setSelectedFilm(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X size={16}/>
                </button>
                {selectedFilm.isKazakh && (
                  <span className="absolute top-3 left-3 badge bg-brand-600 text-white">🇰🇿 {t('filterKaz')}</span>
                )}
              </div>

              <div className="p-6">
                <h2 className="font-display text-2xl font-bold mb-3">{localModal.title}</h2>

                <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-neutral-800">
                  <div><span className="text-[var(--muted)]">{t('fieldName') || 'Режиссёр'}: </span><span className="font-medium">{localModal.director}</span></div>
                  <div><span className="text-[var(--muted)]">{t('sortNewest') || 'Год'}: </span><span className="font-medium">{selectedFilm.year}</span></div>
                  {selectedFilm.duration && (
                    <div><span className="text-[var(--muted)]">Длительность: </span><span className="font-medium">{selectedFilm.duration} мин.</span></div>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="text-[var(--muted)]">Рейтинг: </span>
                    <Star size={13} className="fill-amber-400 text-amber-400 ml-1"/>
                    <span className="font-bold">{selectedFilm.avgRating ? selectedFilm.avgRating.toFixed(1) : '—'}</span>
                  </div>
                </div>

                <div className="flex gap-1 flex-wrap mb-4">
                  {localModal.genres.map(g => (
                    <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                  ))}
                  {selectedFilm.country.map(c => (
                    <span key={c} className="badge bg-blue-50 text-blue-700 text-xs flex items-center gap-1">
                      <Globe size={9}/>{c}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-[var(--muted)] leading-relaxed mb-6">{localModal.synopsis}</p>

                {selectedFilm.awards && selectedFilm.awards.length > 0 && (
                  <div className="bg-amber-50 rounded-xl p-3 mb-4">
                    <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
                      <Award size={11}/>Награды
                    </p>
                    {selectedFilm.awards.map(a => (
                      <p key={a} className="text-xs text-amber-800">🏆 {a}</p>
                    ))}
                  </div>
                )}

                {/* Блок оценки */}
                <div className="border-t border-[var(--border)] pt-4 mb-4">
                  <p className="text-sm font-medium mb-2 text-neutral-800">Оценить фильм</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <button key={s} onClick={() => rateFilm(selectedFilm.id, s)} aria-label={`${s} / 5`} className="transition-transform hover:scale-125 active:scale-95">
                        <Star size={24} className={`transition-colors ${(userRatings[selectedFilm.id] || 0) >= s ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}/>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Кнопка запуска трейлера из карточки подробнее */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {hasTrailer(selectedFilm) && (
                    <button
                      onClick={() => { setSelectedFilm(null); setTrailerFilm(selectedFilm) }}
                      className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors active:scale-95"
                    >
                      <Play size={14}/>{t('watchNow') || 'Смотреть трейлер'}
                    </button>
                  )}
                </div>

                <ShareButtons title={`${localModal.title} — KazFilmFest`}/>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Трейлер Модалка (Просмотр YouTube плеера) */}
      {trailerFilm && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setTrailerFilm(null)}
        >
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setTrailerFilm(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <X size={20}/>
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${TRAILERS[trailerFilm.id]}?autoplay=1`}
              title="YouTube video player"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </div>
  )
}
