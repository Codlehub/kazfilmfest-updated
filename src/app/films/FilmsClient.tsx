'use client'
import { useState } from 'react'
import { Star, Play, Award, Globe, X } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

// YouTube трейлеры по названию фильма
const TRAILERS: Record<string, string> = {
  'Ауру':                  'SFwCm8vpdbM',
  'Ayru':                  'nBuAkFHzMpE',
  'Зона интересов':        'jQhSA9ViC9k',
  'The Zone of Interest':  'vb-sS5BTZSU',
  'Анатомия падения':      'cDtaI3KFumsk',
  'Anatomy of a Fall':     'EJQM1nEhv5k',
  'Треугольник печали':    'AJq2TZYuPjI',
  'Triangle of Sadness':   'VDvAz1cTlqo',
  'Паралимпиец':           'wrkw672FHKc',
  'Айка':                  'OcLDiP_SwZI',
  'Ayka':                  'I-M5XHKF1tg',
  'Паразиты':              'w9OFMPeZAMk',
  'Parasite':              'GGnM74uxjlo',
  'Тюльпан':               'MpMlC37VIMQs',
  'Tulpan':                'iy2AjbJIFLs',
  'Чёрный, чёрный человек': '4gAD2UBE1rw',
  'Томирис':               'UIxUNcqV0wo',
  'Дюна':                  'DOlTmIhEsg0',
  'Драйв май кар':         '6BPKPb_RTwI',
  'Игла':                  'vrjvovPsIJI',
  'Кочевник':              '8JOTj_h59XE',
  'Балхаш':                'ScMzIvxBSi4',
  'Степь зовёт':           'ScMzIvxBSi4',
  'Son of the Nomad':      'dQw4w9WgXcQ',
  'Огни Алматы':           'LXb3EKWsInQ',
  'The Silk Road Chronicles': 'jNQXAC9IVRw',
}

const STATIC_FILMS = [
  {
    id: 'f-auru', title: 'Ауру', titleKz: 'Ауру',
    director: 'Айторе Жолдаскали', year: 2025, duration: 117,
    genre: ['Драма', 'Триллер'], country: ['Казахстан'],
    synopsis: 'Азамат и Таншолпан — молодая семья, утонувшая в долгах. На грани отчаяния Азамат придумывает схему: выдать жену за смертельно больную и собрать деньги на «лечение».',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Auru.jpg',
    awards: ['Награды', 'Выбор критиков'], isKazakh: true, avgRating: 4.0,
  },
  {
    id: 'f-zone', title: 'Зона интересов', titleKz: null,
    director: 'Джонатан Глейзер', year: 2023, duration: 105,
    genre: ['Драма', 'Исторический'], country: ['Великобритания', 'Польша', 'США'],
    synopsis: 'Жизнь коменданта Освенцима и его семьи по другую сторону стены концентрационного лагеря. Лауреат премии «Оскар» за лучший международный фильм.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Zona.jpg',
    awards: ['Оскар — Лучший международный фильм 2024', 'Гран-при Каннского МКФ 2023'], isKazakh: false, avgRating: 4.5,
  },
  {
    id: 'f-anatomy', title: 'Анатомия падения', titleKz: null,
    director: 'Жюстин Трие', year: 2023, duration: 152,
    genre: ['Детектив', 'Драма'], country: ['Франция'],
    synopsis: 'Женщина обвиняется в убийстве мужа. Её сын-очевидец должен выбрать правду. Победитель Золотой пальмовой ветви Каннского МКФ.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Anatomiya.jpg',
    awards: ['Золотая пальмовая ветвь — Канны 2023', 'Оскар — Лучший оригинальный сценарий 2024'], isKazakh: false, avgRating: 4.6,
  },
  {
    id: 'f-triangle', title: 'Треугольник печали', titleKz: null,
    director: 'Рубен Эстлунд', year: 2022, duration: 147,
    genre: ['Комедия', 'Сатира'], country: ['Швеция', 'Франция', 'Германия'],
    synopsis: 'Модели, олигархи и уборщица на роскошной яхте — жёсткая сатира на классовое общество. Вторая Золотая пальма для Эстлунда.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/triangle.jpg',
    awards: ['Золотая пальмовая ветвь — Канны 2022'], isKazakh: false, avgRating: 4.1,
  },
  {
    id: 'f-para', title: 'Паралимпиец', titleKz: null,
    director: 'Адилхан Ержанов', year: 2023, duration: 98,
    genre: ['Драма', 'Спорт'], country: ['Казахстан', 'Франция'],
    synopsis: 'История казахстанского спортсмена, преодолевающего физические и бюрократические барьеры на пути к Паралимпийским играм.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/paralimpies.jpg',
    awards: ['Номинация — Евразия IFF 2023'], isKazakh: true, avgRating: 4.3,
  },
  {
    id: 'f-aika', title: 'Айка', titleKz: 'Айка',
    director: 'Сергей Дворцевой', year: 2018, duration: 93,
    genre: ['Драма'], country: ['Казахстан', 'Россия', 'Германия', 'Польша', 'Китай'],
    synopsis: 'Молодая женщина из Киргизии бросает новорождённого ребёнка и скрывается в зимней Москве. Саамал Еслямова получила приз за лучшую женскую роль в Каннах.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Aika.jpg',
    awards: ['Лучшая женская роль — Канны 2018', 'Номинация на Оскар от Казахстана'], isKazakh: true, avgRating: 4.7,
  },
  {
    id: 'f-parasite', title: 'Паразиты', titleKz: null,
    director: 'Пон Джун-хо', year: 2019, duration: 132,
    genre: ['Триллер', 'Драма', 'Комедия'], country: ['Южная Корея'],
    synopsis: 'Бедная семья постепенно проникает в жизнь богатой. Первый азиатский фильм, выигравший Оскар за лучший фильм года.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/parasite.jpg',
    awards: ['Оскар — Лучший фильм 2020', 'Золотая пальмовая ветвь — Канны 2019'], isKazakh: false, avgRating: 4.9,
  },
  {
    id: 'f-tulpan', title: 'Тюльпан', titleKz: 'Тюлпан',
    director: 'Сергей Дворцевой', year: 2008, duration: 100,
    genre: ['Драма', 'Комедия'], country: ['Казахстан', 'Россия', 'Германия', 'Швейцария', 'Польша'],
    synopsis: 'Молодой моряк возвращается в казахстанскую степь и мечтает стать пастухом, но для этого ему нужна жена. Один из ключевых фильмов нового казахского кино.',
    poster: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Tulpan.jpg',
    awards: ['Приз «Особый взгляд» — Канны 2008', 'Лучший иностранный фильм — European Film Awards 2008'], isKazakh: true, avgRating: 4.6,
  },
]

interface Film {
  id: string; title: string; titleKz?: string | null; director: string; year: number
  duration?: number | null; genre: string[]; country: string[]
  synopsis?: string | null; poster?: string | null; awards: string[]
  isKazakh: boolean; avgRating?: number
}

function TrailerModal({ film, onClose }: { film: Film; onClose: () => void }) {
  const { t } = useLang()
  const youtubeId = TRAILERS[film.title] || TRAILERS[film.titleKz || '']
  
  return (
    <div 
      className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 animate-fadeIn"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-3xl animate-scale-in">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-display font-bold">{film.title} — {t('filmsTrailerTitle')}</h3>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X size={20}/>
          </button>
        </div>
        <div className="aspect-video rounded-2xl overflow-hidden bg-black">
          {youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
              className="w-full h-full"
              allowFullScreen
              allow="autoplay; encrypted-media"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/40">
              <Play size={48} className="mb-3"/>
              <p className="text-sm">{t('filmsTrailerUnavailable')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function FilmsClient({ films: dbFilms }: { films: any[] }) {
  const { t, lang } = useLang()

  const allFilms: Film[] = dbFilms && dbFilms.length > 0
    ? dbFilms.map(f => ({
        ...f,
        avgRating: f.ratings?.length
          ? f.ratings.reduce((a: number, r: any) => a + r.score, 0) / f.ratings.length
          : 4.0,
      }))
    : STATIC_FILMS

  const [filter, setFilter] = useState<'all' | 'kz'>('all')
  const [sort, setSort] = useState<'year' | 'rating' | 'title'>('year')
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null)
  const [trailerFilm, setTrailerFilm] = useState<Film | null>(null)
  const [userRatings, setUserRatings] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')

  const filtered = allFilms
    .filter(f => filter === 'all' || f.isKazakh)
    .filter(f => {
      if (!search) return true
      const searchLower = search.toLowerCase()
      const titleMatch = f.title.toLowerCase().includes(searchLower)
      const titleKzMatch = f.titleKz?.toLowerCase().includes(searchLower) || false
      const directorMatch = f.director.toLowerCase().includes(searchLower)
      return titleMatch || titleKzMatch || directorMatch
    })
    .sort((a, b) => {
      if (sort === 'year') return b.year - a.year
      if (sort === 'rating') return (b.avgRating || 0) - (a.avgRating || 0)
      return a.title.localeCompare(b.title)
    })

  const rateFilm = (filmId: string, score: number) => {
    setUserRatings(prev => ({ ...prev, [filmId]: score }))
    toast.success(t('filmsRatingSaved')?.replace('{{score}}', String(score)) || `Оценка ${score} сохранена!`)
  }

  const hasTrailer = (film: Film) =>
    `!!(TRAILERS[film.title] || TRAILERS[film.titleKz || ''])`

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
            {t('allFilms') || t('filmsCountAll')} ({allFilms.length})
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
          <p>{t('noResults') || t('filmsNotFound')}</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((film, i) => (
          <div
            key={film.id}
            className={`card-hover overflow-hidden animate-fadeInUp stagger-${Math.min(i + 1, 6)}`}
          >
            {/* Poster */}
            <div
              className="h-52 overflow-hidden relative cursor-pointer group"
              onClick={() => setSelectedFilm(film)}
            >
              <img
                src={film.poster || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&fit=crop'}
                alt={film.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Play overlay */}
              {hasTrailer(film) && (
                <div
                  className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center"
                  onClick={e => { e.stopPropagation(); setTrailerFilm(film) }}
                >
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 transform duration-200">
                    <Play size={18} className="text-dark ml-0.5"/>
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

            {/* Info */}
            <div className="p-4 cursor-pointer" onClick={() => setSelectedFilm(film)}>
              <h3 className="font-display font-bold text-base leading-snug">
                {lang === 'kz' && film.titleKz ? film.titleKz : film.title}
              </h3>
              {film.titleKz && lang !== 'kz' && <p className="text-xs text-[var(--muted)] mb-1">{film.titleKz}</p>}
              <p className="text-xs text-[var(--muted)] mb-2">
                {t('fieldName') || 'Режиссёр'}: {film.director} · {film.year}
              </p>
              <div className="flex flex-wrap gap-1 mb-2">
                {film.genre.slice(0, 2).map(g => (
                  <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                ))}
              </div>
              <p className="text-xs text-[var(--muted)] line-clamp-2">{film.synopsis}</p>
            </div>

            {/* Trailer button */}
            {hasTrailer(film) && (
              <div className="px-4 pb-4">
                <button
                  onClick={() => setTrailerFilm(film)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-dark text-white text-xs font-semibold hover:bg-brand-500 transition-colors active:scale-95"
                >
                  <Play size={13}/> {t('watchNow') || 'Смотреть трейлер'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Film Detail Modal */}
      {selectedFilm && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
          onClick={e => e.target === e.currentTarget && setSelectedFilm(null)}
        >
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Header image */}
            <div className="relative h-56 overflow-hidden rounded-t-2xl">
              <img
                src={selectedFilm.poster || ''}
                alt={selectedFilm.title}
                className="w-full h-full object-cover"
              />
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
              <h2 className="font-display text-2xl font-bold mb-1">
                {lang === 'kz' && selectedFilm.titleKz ? selectedFilm.titleKz : selectedFilm.title}
              </h2>
              {selectedFilm.titleKz && lang !== 'kz' && (
                <p className="text-sm text-[var(--muted)] mb-3">{selectedFilm.titleKz}</p>
              )}

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-neutral-800">
                <div><span className="text-[var(--muted)]">{t('fieldName') || 'Режиссёр'}: </span><span className="font-medium">{selectedFilm.director}</span></div>
                <div><span className="text-[var(--muted)]">{t('sortNewest') || 'Год'}: </span><span className="font-medium">{selectedFilm.year}</span></div>
                {selectedFilm.duration && (
                  <div><span className="text-[var(--muted)]">{t('fieldDuration') || 'Длительность'}: </span><span className="font-medium">{selectedFilm.duration} {t('appMin') || 'мин.'}</span></div>
                )}
                <div className="flex items-center gap-1">
                  <span className="text-[var(--muted)]">{t('sortRating') || 'Рейтинг'}: </span>
                  <Star size={13} className="fill-amber-400 text-amber-400 ml-1"/>
                  <span className="font-bold">{(selectedFilm.avgRating || 4.0).toFixed(1)}</span>
                </div>
              </div>

              <div className="flex gap-1 flex-wrap mb-4">
                {selectedFilm.genre.map(g => (
                  <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>
                ))}
                {selectedFilm.country.map(c => (
                  <span key={c} className="badge bg-blue-50 text-blue-700 text-xs flex items-center gap-1">
                    <Globe size={9}/>{c}
                  </span>
                ))}
              </div>

              {selectedFilm.synopsis && (
                <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">{selectedFilm.synopsis}</p>
              )}

              {selectedFilm.awards && selectedFilm.awards.length > 0 && (
                <div className="bg-amber-50 rounded-xl p-3 mb-4">
                  <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
                    <Award size={11}/>{t('archiveTitle') || 'Награды'}
                  </p>
                  {selectedFilm.awards.map(a => (
                    <p key={a} className="text-xs text-amber-800">🏆 {a}</p>
                  ))}
                </div>
              )}

              {/* User rating */}
              <div className="border-t border-[var(--border)] pt-4 mb-4">
                <p className="text-sm font-medium mb-2 text-neutral-800">{t('sortRating') || 'Ваша оценка'}</p>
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
                          (userRatings[selectedFilm.id] || 0) >= s
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  {userRatings[selectedFilm.id] && (
                    <span className="text-sm text-[var(--muted)] ml-2 self-center">
                      {userRatings[selectedFilm.id]}/5
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 mb-4">
                {hasTrailer(selectedFilm) && (
                  <button
                    onClick={() => { setSelectedFilm(null); setTrailerFilm(selectedFilm) }}
                    className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors"
                  >
                    <Play size={14}/>{t('watchNow') || 'Смотреть трейлер'}
                  </button>
                )}
              </div>

              <ShareButtons title={`${selectedFilm.title} — KazFilmFest`}/>
            </div>
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      {trailerFilm && (
        <TrailerModal film={trailerFilm} onClose={() => setTrailerFilm(null)}/>
      )}
    </div>
  )
}
