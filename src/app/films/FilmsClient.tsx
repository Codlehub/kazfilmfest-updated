'use client'
import { useState } from 'react'
import { Star, Filter, Play, Award, Globe, X } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const STATIC_FILMS = [
  { id: 'f1', title: 'Балхаш', titleKz: 'Балқаш', director: 'Асель Нуркенова', year: 2024, duration: 94, genre: ['Документальное','Экология'], country: ['Казахстан'], synopsis: 'Документальный фильм об усыхании озера Балхаш и судьбах рыбаков. Поэтическое кино о памяти, утрате и надежде.', poster: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&fit=crop', awards: ['Гран-при — Astana Eco Film 2024'], isKazakh: true, avgRating: 4.8 },
  { id: 'f2', title: 'Степь зовёт', titleKz: 'Дала шақырады', director: 'Бауыржан Шакенов', year: 2024, duration: 118, genre: ['Драма','Исторический'], country: ['Казахстан'], synopsis: 'Эпическая история о семье кочевников, сохраняющей традиции в современном мире. Снят на трёх языках.', poster: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=400&fit=crop', awards: ['Гран-при — Turan Film Festival 2024'], isKazakh: true, avgRating: 4.6 },
  { id: 'f3', title: 'Огни Алматы', titleKz: null, director: 'Дина Смаилова', year: 2023, duration: 87, genre: ['Короткометражное','Городское'], country: ['Казахстан'], synopsis: 'Истории пяти ночных путников, чьи судьбы пересекаются в одну ночь в современном Алматы.', poster: 'https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?w=400&fit=crop', awards: ['Лучший дебют — Almaty FF 2023'], isKazakh: true, avgRating: 4.3 },
  { id: 'f4', title: 'Son of the Nomad', titleKz: null, director: 'Yermek Tursunov', year: 2023, duration: 102, genre: ['Драма'], country: ['Казахстан','Франция'], synopsis: 'A young Kazakh filmmaker returns to his homeland after years abroad. Premiered at Cannes Directors Fortnight.', poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&fit=crop', awards: ['Каннский МКФ — Двухнедельник 2023'], isKazakh: true, avgRating: 4.5 },
  { id: 'f5', title: 'The Silk Road Chronicles', titleKz: null, director: 'Zhang Wei', year: 2024, duration: 132, genre: ['Исторический','Приключения'], country: ['Китай','Казахстан'], synopsis: 'Epic co-production following three generations of a merchant family along the ancient Silk Road.', poster: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&fit=crop', awards: ['Лучший копродукционный — Astana IFF 2024'], isKazakh: false, avgRating: 4.1 },
  { id: 'f6', title: 'Аральское море', titleKz: 'Арал теңізі', director: 'Сабира Тасова', year: 2023, duration: 76, genre: ['Документальное','Экология'], country: ['Казахстан'], synopsis: 'Хроника экологической катастрофы Аральского моря через истории местных жителей.', poster: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&fit=crop', awards: ['Лучший дебют — Astana IFF 2023'], isKazakh: true, avgRating: 4.7 },
]

interface Film {
  id: string; title: string; titleKz: string | null; director: string; year: number; duration: number | null
  genre: string[]; country: string[]; synopsis: string | null; poster: string | null
  awards: string[]; isKazakh: boolean; avgRating?: number
}

export function FilmsClient({ films: dbFilms }: { films: any[] }) {
  const { t } = useLang()
  const allFilms: Film[] = dbFilms.length > 0 ? dbFilms.map(f => ({
    ...f, avgRating: f.ratings?.length ? f.ratings.reduce((a: number, r: any) => a + r.score, 0) / f.ratings.length : 4.0
  })) : STATIC_FILMS

  const [filter, setFilter] = useState<'all' | 'kz'>('all')
  const [sort, setSort] = useState<'year' | 'rating' | 'title'>('year')
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null)
  const [userRatings, setUserRatings] = useState<Record<string, number>>({})
  const [search, setSearch] = useState('')

  const filtered = allFilms
    .filter(f => filter === 'all' || f.isKazakh)
    .filter(f => !search || f.title.toLowerCase().includes(search.toLowerCase()) || f.director.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'year') return b.year - a.year
      if (sort === 'rating') return (b.avgRating || 0) - (a.avgRating || 0)
      return a.title.localeCompare(b.title)
    })

  const rateFilm = (filmId: string, score: number) => {
    setUserRatings(prev => ({ ...prev, [filmId]: score }))
    toast.success(`Оценка ${score}/5 сохранена!`)
  }

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fadeInUp">
        <div className="flex gap-1 bg-white border border-[var(--border)] rounded-xl p-1">
          <button onClick={() => setFilter('all')} className={`tab-item text-sm ${filter === 'all' ? 'active' : ''}`}>{t('filterAll')} ({allFilms.length})</button>
          <button onClick={() => setFilter('kz')} className={`tab-item text-sm ${filter === 'kz' ? 'active' : ''}`}>🇰🇿 {t('filterKaz')} ({allFilms.filter(f=>f.isKazakh).length})</button>
        </div>
        <select value={sort} onChange={e => setSort(e.target.value as any)}
          className="select-base w-auto text-sm">
          <option value="year">{t('sortNewest')}</option>
          <option value="rating">{t('sortRating')}</option>
          <option value="title">А–Я</option>
        </select>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по названию..." className="input-base w-auto flex-1 min-w-[160px] text-sm"/>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--muted)] animate-fadeIn">
          <div className="text-4xl mb-3">🎬</div>
          <p>Фильмы не найдены</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((film, i) => (
          <div key={film.id}
            className={`card-hover overflow-hidden cursor-pointer animate-fadeInUp stagger-${Math.min(i+1,6)}`}
            onClick={() => setSelectedFilm(film)}>
            <div className="h-48 overflow-hidden relative">
              <img src={film.poster || 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=400&fit=crop'}
                alt={film.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"/>
              {film.isKazakh && (
                <span className="absolute top-2 left-2 badge bg-brand-500 text-white text-xs">🇰🇿 КЗ</span>
              )}
              <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded-lg flex items-center gap-1">
                <Star size={10} className="fill-amber-400 text-amber-400"/>{(film.avgRating || 4.0).toFixed(1)}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-display font-bold text-base leading-snug">{film.title}</h3>
              {film.titleKz && <p className="text-xs text-[var(--muted)] mb-1">{film.titleKz}</p>}
              <p className="text-xs text-[var(--muted)] mb-2">реж. {film.director} · {film.year}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {film.genre.slice(0,2).map(g => (
                  <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] text-xs">{g}</span>
                ))}
                <span className="badge bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] text-xs">{film.country.join(', ')}</span>
              </div>
              <p className="text-xs text-[var(--muted)] line-clamp-2">{film.synopsis}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Film Detail Modal */}
      {selectedFilm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
          onClick={e => e.target === e.currentTarget && setSelectedFilm(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="relative h-56 overflow-hidden rounded-t-2xl">
              <img src={selectedFilm.poster || ''} alt={selectedFilm.title} className="w-full h-full object-cover"/>
              <button onClick={() => setSelectedFilm(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors">
                <X size={16}/>
              </button>
              {selectedFilm.isKazakh && <span className="absolute top-3 left-3 badge bg-brand-500 text-white">🇰🇿 Казахстанское кино</span>}
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold mb-1">{selectedFilm.title}</h2>
              {selectedFilm.titleKz && <p className="text-sm text-[var(--muted)] mb-3">{selectedFilm.titleKz}</p>}
              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div><span className="text-[var(--muted)]">Режиссёр: </span><span className="font-medium">{selectedFilm.director}</span></div>
                <div><span className="text-[var(--muted)]">Год: </span><span className="font-medium">{selectedFilm.year}</span></div>
                {selectedFilm.duration && <div><span className="text-[var(--muted)]">Длительность: </span><span className="font-medium">{selectedFilm.duration} мин</span></div>}
                <div className="flex items-center gap-1"><span className="text-[var(--muted)]">Рейтинг: </span><Star size={13} className="fill-amber-400 text-amber-400 ml-1"/><span className="font-bold">{(selectedFilm.avgRating||4.0).toFixed(1)}</span></div>
              </div>
              <div className="flex gap-1 flex-wrap mb-4">
                {selectedFilm.genre.map(g => <span key={g} className="badge bg-[var(--surface)] border border-[var(--border)] text-xs">{g}</span>)}
                {selectedFilm.country.map(c => <span key={c} className="badge bg-blue-50 text-blue-700 text-xs flex items-center gap-1"><Globe size={9}/>{c}</span>)}
              </div>
              {selectedFilm.synopsis && <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">{selectedFilm.synopsis}</p>}
              {selectedFilm.awards.length > 0 && (
                <div className="bg-amber-50 rounded-xl p-3 mb-4">
                  <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1"><Award size={11}/>Награды</p>
                  {selectedFilm.awards.map(a => <p key={a} className="text-xs text-amber-800">🏆 {a}</p>)}
                </div>
              )}

              {/* User rating */}
              <div className="border-t border-[var(--border)] pt-4 mb-4">
                <p className="text-sm font-medium mb-2">Ваша оценка</p>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} onClick={() => rateFilm(selectedFilm.id, s)}
                      className="transition-transform hover:scale-125 active:scale-95">
                      <Star size={24} className={`transition-colors ${(userRatings[selectedFilm.id]||0) >= s ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}/>
                    </button>
                  ))}
                  {userRatings[selectedFilm.id] && <span className="text-sm text-[var(--muted)] ml-2 self-center">{userRatings[selectedFilm.id]}/5</span>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedFilm.awards.length > 0 && (
                  <button onClick={() => { toast.success('Трейлер открывается...') }} className="btn-primary text-sm">
                    <Play size={14}/>Смотреть трейлер
                  </button>
                )}
                <ShareButtons title={`${selectedFilm.title} — KazFilmFest`}/>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
