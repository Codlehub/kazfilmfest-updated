'use client'
import { useState } from 'react'
import { Star, Play, Award, Globe, X } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

// Стабильная карта трейлеров по ID фильма (YouTube ссылки)
const TRAILERS: Record<string, string> = {
  '89e7c186-d37b-4974-af2b-1eee52ebea76': 'SFwCm8vpdbM', // Ауру
  '6128f3a6-6201-4db9-9455-32a0bc5ab339': 'jQhSA9ViC9k', // Зона интересов
  'cc2d6202-ce8f-42ef-a660-d135424abece': 'cDtaI3KFumsk', // Анатомия падения
  '26d16525-6f51-4101-a532-24aff8a8b88a': 'AJq2TZYuPjI', // Треугольник печали
  '854bfcc0-0924-4467-a277-90ea5c67fbfd': 'wrkw672FHKc', // Паразиты
  '682cba86-6555-46c6-8110-519ce7029446': 'OcLDiP_SwZI', // Айка
  '33a82065-7bc9-48b6-b327-0080d7d87297': 'w9OFMPeZAMk', // Тюльпан
}

// Интерфейс полностью повторяет вашу модель Film из schema.prisma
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

interface FilmsClientProps {
  films: Film[]
}

export function FilmsClient({ films: dbFilms }: FilmsClientProps) {
  const { t, lang } = useLang()

  // Рассчитываем дефолтный рейтинг, если его нет в базе
  const allFilms: Film[] = dbFilms?.map(f => ({
    ...f,
    avgRating: (f as any).ratings?.length
      ? (f as any).ratings.reduce((a: number, r: any) => a + r.score, 0) / (f as any).ratings.length
      : 4.5,
  })) || []

  const [filter, setFilter] = useState<'all' | 'kz'>('all')
  const [sort, setSort] = useState<'year' | 'rating' | 'title'>('year')
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null)
  const [userRatings, setUserRatings] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')

  // Функция-адаптер: парсит строки со знаком "|" под нужный язык
  const getLocalizedData = (film: Film) => {
    const getPart = (text: string | null, index: number): string => {
      if (!text) return ''
      const parts = text.split('|').map(p => p.trim())
      // Если перевода нет, плавно откатываемся на русский (индекс 0)
      return parts[index] || parts[0] || ''
    }

    if (lang === 'kz') {
      return {
        title: film.titleKz || film.title, // Специфичное поле из вашей БД
        director: getPart(film.director, 1), // 1 — KZ
        synopsis: getPart(film.synopsis, 1),
      }
    }

    if (lang === 'en') {
      return {
        title: film.title, // Фолбек на оригинальный тайтл для EN
        director: getPart(film.director, 2), // 2 — EN
        synopsis: getPart(film.synopsis, 2),
      }
    }

    // Дефолтный русский язык (индекс 0)
    return {
      title: film.title,
      director: getPart(film.director, 0),
      synopsis: getPart(film.synopsis, 0),
    }
  }

  // Фильтрация, живой поиск и сортировка данных
  const filtered = allFilms
    .filter(f => filter === 'all' || f.isKazakh)
    .filter(f => {
      if (!search) return true
      const searchLower = search.toLowerCase()
      const local = getLocalizedData(f)
      
      return (
        local.title.toLowerCase().includes(searchLower) ||
        local.director.toLowerCase().includes(searchLower) ||
        f.genre.some(g => g.toLowerCase().includes(searchLower))
      )
    })
    .sort((a, b) => {
      if (sort === 'year') return b.year - a.year
      if (sort === 'rating') return (b.avgRating || 0) - (a.avgRating || 0)
      
      const titleA = getLocalizedData(a).title
      const titleB = getLocalizedData(b).title
      return titleA.localeCompare(titleB)
    })

  const rateFilm = (filmId: string, score: number) => {
    setUserRatings(prev => ({ ...prev, [filmId]: score }))
    toast.success(t('filmsRatingSaved')?.replace('{{score}}', String(score)) || `Оценка ${score} сохранена!`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display mb-2">{t('films') || 'Фильмы'}</h1>
        <p className="text-neutral-500">{t('filmsPageDesc') || 'Список фестивальных кинокартин'}</p>
      </div>

      {/* Панель управления / Фильтры */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-1 bg-neutral-100 border border-neutral-200 rounded-xl p-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'all' ? 'bg-white shadow-sm text-black' : 'text-neutral-600 hover:text-black'}`}
          >
            {t('allFilms') || 'Все'} ({allFilms.length})
          </button>
          <button
            onClick={() => setFilter('kz')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'kz' ? 'bg-white shadow-sm text-black' : 'text-neutral-600 hover:text-black'}`}
          >
            🇰🇿 {t('kazFilms') || 'Казахстанские'} ({allFilms.filter(f => f.isKazakh).length})
          </button>
        </div>
        
        <select
          value={sort}
          onChange={e => setSort(e.target.value as any)}
          className="bg-white border border-neutral-200 rounded-xl px-3 py-2 text-sm font-medium text-neutral-800 outline-none cursor-pointer"
        >
          <option value="year">{t('sortNewest') || 'Сначала новые'}</option>
          <option value="rating">{t('sortRating') || 'По рейтингу'}</option>
          <option value="title">{t('filmsSortAZ') || 'По алфавиту'}</option>
        </select>
        
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('search') || 'Поиск фильма или режиссёра...'}
          className="bg-white border border-neutral-200 rounded-xl px-4 py-2 text-sm outline-none flex-1 min-w-[200px] focus:border-neutral-400 transition-colors"
        />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-neutral-400">
          <div className="text-4xl mb-2">🎬</div>
          <p>{t('noResults') || 'Фильмы не найдены'}</p>
        </div>
      )}

      {/* Сетка карточек фильмов */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map((film) => {
          const local = getLocalizedData(film)
          return (
            <div 
              key={film.id} 
              className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer group"
              onClick={() => setSelectedFilm(film)}
            >
              <div className="h-56 overflow-hidden relative bg-neutral-100">
                <img
                  src={film.poster || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&fit=crop'}
                  alt={local.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />
                {film.isKazakh && (
                  <span className="absolute top-3 left-3 bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md">🇰🇿 КЗ</span>
                )}
                <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded-lg flex items-center gap-1 font-semibold">
                  <Star size={12} className="fill-amber-400 text-amber-400"/>
                  {(film.avgRating || 4.5).toFixed(1)}
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-display font-bold text-lg text-neutral-900 leading-snug mb-1">{local.title}</h3>
                <p className="text-xs text-neutral-500 mb-3">
                  {t('fieldName') || 'Режиссёр'}: <span className="text-neutral-700 font-medium">{local.director}</span> · {film.year}
                </p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {film.genre.map(g => (
                    <span key={g} className="bg-neutral-50 border border-neutral-200 text-neutral-600 text-[11px] px-2 py-0.5 rounded-md">{g}</span>
                  ))}
                </div>
                <p className="text-sm text-neutral-600 line-clamp-2 mt-auto">{local.synopsis}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Детальное модальное окно */}
      {selectedFilm && (() => {
        const localModal = getLocalizedData(selectedFilm)
        return (
          <div 
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn"
            onClick={() => setSelectedFilm(null)}
          >
            <div 
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative h-64 bg-neutral-900">
                <img src={selectedFilm.poster || ''} alt={localModal.title} className="w-full h-full object-cover opacity-90" />
                <button
                  onClick={() => setSelectedFilm(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors border border-white/20"
                >
                  <X size={18}/>
                </button>
              </div>

              <div className="p-6">
                <h2 className="font-display text-2xl font-bold text-neutral-900 mb-4">{localModal.title}</h2>

                <div className="grid grid-cols-2 gap-4 mb-5 text-sm border-b border-neutral-100 pb-4">
                  <div><span className="text-neutral-400">{t('fieldName') || 'Режиссёр'}:</span> <span className="font-medium text-neutral-800">{localModal.director}</span></div>
                  <div><span className="text-neutral-400">{t('sortNewest') || 'Год'}:</span> <span className="font-medium text-neutral-800">{selectedFilm.year}</span></div>
                  {selectedFilm.duration && (
                    <div><span className="text-neutral-400">Длительность:</span> <span className="font-medium text-neutral-800">{selectedFilm.duration} мин.</span></div>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="text-neutral-400">Рейтинг:</span>
                    <Star size={14} className="fill-amber-400 text-amber-400 ml-1"/>
                    <span className="font-bold text-neutral-800">{(selectedFilm.avgRating || 4.5).toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex gap-1.5 flex-wrap mb-4">
                  {selectedFilm.genre.map(g => (
                    <span key={g} className="bg-neutral-100 text-neutral-700 text-xs px-2.5 py-1 rounded-md">{g}</span>
                  ))}
                  {selectedFilm.country.map(c => (
                    <span key={c} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md flex items-center gap-1">
                      <Globe size={12}/>{c}
                    </span>
                  ))}
                </div>

                <p className="text-neutral-600 leading-relaxed text-sm mb-6 whitespace-pre-line">{localModal.synopsis}</p>

                {selectedFilm.awards && selectedFilm.awards.length > 0 && (
                  <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-4 mb-5">
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Award size={14}/>Награды и номинации
                    </p>
                    {selectedFilm.awards.map(award => (
                      <p key={award} className="text-sm text-amber-900">🏆 {award}</p>
                    ))}
                  </div>
                )}

                {/* Интерактивный блок рейтинга */}
                <div className="border-t border-neutral-100 pt-5 mb-5">
                  <p className="text-sm font-semibold text-neutral-800 mb-2">Оцените фильм</p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map(score => (
                      <button
                        key={score}
                        onClick={() => rateFilm(selectedFilm.id, score)}
                        className="transition-transform hover:scale-115 active:scale-95 outline-none"
                      >
                        <Star
                          size={26}
                          className={`transition-colors ${
                            (userRatings[selectedFilm.id] || 0) >= score ? 'fill-amber-400 text-amber-400' : 'text-neutral-200 hover:text-amber-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <ShareButtons title={`${localModal.title} — KazFilmFest`}/>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
