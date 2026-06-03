'use client'
import { useState } from 'react'
import { Trophy, Filter, X, Play, MapPin, Clock, Film, Globe } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'

// Добавь реальные YouTube ID трейлеров в поле trailerYoutubeId
// Пример: 'dQw4w9WgXcQ' → https://youtube.com/watch?v=dQw4w9WgXcQ
const ARCHIVE = [
  // 2024
  {
    id: '1', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Драма', duration: '112 мин',
    description: 'История о казахском пастухе, который борется за сохранение традиционного уклада жизни перед лицом стремительной урбанизации. Фильм исследует конфликт между корнями и прогрессом через призму одной семьи в бескрайних степях Центрального Казахстана.',
    trailerYoutubeId: '', // ← вставь YouTube ID
  },
  {
    id: '2', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова',
    category: 'Лучший документальный', country: 'Казахстан',
    genre: 'Документальный', duration: '87 мин',
    description: 'Документальная поэма об исчезающем озере Балхаш. Автор следует за рыбаками, учёными и жителями прибрежных сёл, чьи судьбы неразрывно связаны с водой.',
    trailerYoutubeId: '',
  },
  {
    id: '3', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2024,
    winner: 'Zhang Wei', film: 'The Silk Road Chronicles', director: 'Zhang Wei',
    category: 'Лучший копродукционный', country: 'Китай/Казахстан',
    genre: 'Исторический', duration: '134 мин',
    description: 'Эпическое путешествие по Великому шёлковому пути глазами торговца XII века. Совместное китайско-казахстанское производство воссоздаёт атмосферу средневековых городов.',
    trailerYoutubeId: '',
  },
  {
    id: '4', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2024,
    winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Документальный', duration: '87 мин',
    description: 'Документальная поэма об исчезающем озере Балхаш. Автор следует за рыбаками, учёными и жителями прибрежных сёл, чьи судьбы неразрывно связаны с водой.',
    trailerYoutubeId: '',
  },
  {
    id: '5', festival: 'Turan Film Festival', festivalId: 'turan-film-festival', year: 2024,
    winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов',
    category: 'Гран-при Тюркского мира', country: 'Казахстан',
    genre: 'Драма', duration: '112 мин',
    description: 'История о казахском пастухе, который борется за сохранение традиционного уклада жизни перед лицом стремительной урбанизации.',
    trailerYoutubeId: '',
  },
  // 2023
  {
    id: '6', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Yermek Tursunov', film: 'Son of the Nomad', director: 'Yermek Tursunov',
    category: 'Гран-при', country: 'Казахстан/Франция',
    genre: 'Драма', duration: '119 мин',
    description: 'Глубоко личная история молодого казаха, выросшего во Франции и вернувшегося на родину предков. Фильм исследует тему идентичности и поиска себя между двумя мирами.',
    trailerYoutubeId: '',
  },
  {
    id: '7', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Адиль Ахметов', film: 'Кочевник XXI', director: 'Адиль Ахметов',
    category: 'Лучший казахский фильм', country: 'Казахстан',
    genre: 'Драма', duration: '96 мин',
    description: 'Современная притча о молодом программисте из Алматы, который бросает всё и уходит в степь. Параллельно разворачивается легенда о батыре, искавшем смысл бытия.',
    trailerYoutubeId: '',
  },
  {
    id: '8', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2023,
    winner: 'Сабира Тасова', film: 'Прощай, Аральское море', director: 'Сабира Тасова',
    category: 'Лучший дебют', country: 'Казахстан',
    genre: 'Документальный', duration: '73 мин',
    description: 'Дебютная работа — пронзительный документальный фильм о людях, оставшихся жить у высохшего Аральского моря. Реквием по целому миру, которого больше нет.',
    trailerYoutubeId: '',
  },
  {
    id: '9', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2023,
    winner: 'Максат Алибеков', film: 'Последние пастбища', director: 'Максат Алибеков',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Документальный', duration: '81 мин',
    description: 'Документальное исследование последних кочевых пастбищ Казахстана и людей, сохраняющих вековые традиции скотоводства вопреки натиску современности.',
    trailerYoutubeId: '',
  },
  {
    id: '10', festival: 'Almaty Film Festival', festivalId: 'almaty-film-festival', year: 2023,
    winner: 'Дина Смаилова', film: 'Огни Алматы', director: 'Дина Смаилова',
    category: 'Лучший дебют', country: 'Казахстан',
    genre: 'Драма', duration: '88 мин',
    description: 'Дебютная городская драма о трёх молодых людях, чьи пути пересекаются в ночном Алматы. Нуар-атмосфера мегаполиса и истории о мечтах, потерях и надежде.',
    trailerYoutubeId: '',
  },
  // 2022
  {
    id: '11', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Рустем Абенов', film: 'Алатау', director: 'Рустем Абенов',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Драма', duration: '107 мин',
    description: 'Философская притча о горном проводнике, который ведёт группу альпинистов к вершине Алатау. Путешествие через горы становится метафорой пути человека через испытания.',
    trailerYoutubeId: '',
  },
  {
    id: '12', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Назгуль Сарикова', film: 'Женщины степей', director: 'Назгуль Сарикова',
    category: 'Лучшая режиссура', country: 'Казахстан',
    genre: 'Драма', duration: '98 мин',
    description: 'Три поколения казахских женщин одной семьи — бабушка, мать и дочь — каждая в своё время сталкивается с одним и тем же выбором между долгом и свободой.',
    trailerYoutubeId: '',
  },
  {
    id: '13', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2022,
    winner: 'Тимур Бекмамбетов', film: 'Nomad Digital', director: 'Тимур Бекмамбетов',
    category: 'Инновационный фильм', country: 'Казахстан/США',
    genre: 'Экшн', duration: '115 мин',
    description: 'Первый казахстанский screenlife-фильм, действие которого разворачивается на экранах устройств. Молодой хакер из Астаны расследует исчезновение отца через цифровые следы.',
    trailerYoutubeId: '',
  },
  // 2021
  {
    id: '14', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2021,
    winner: 'Дарежан Омирбаев', film: 'Шахматист', director: 'Дарежан Омирбаев',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Драма', duration: '92 мин',
    description: 'Минималистичная драма мастера казахского кино. Профессор философии переживает личный кризис и находит спасение в шахматах — игре, где каждый ход имеет смысл.',
    trailerYoutubeId: '',
  },
  {
    id: '15', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2021,
    winner: 'Алия Нурова', film: 'Вода в пустыне', director: 'Алия Нурова',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Документальный', duration: '68 мин',
    description: 'Документальный фильм о проекте по восстановлению воды в опустыненных районах южного Казахстана и о людях, посвятивших жизнь борьбе с наступающей пустыней.',
    trailerYoutubeId: '',
  },
]

type ArchiveEntry = typeof ARCHIVE[0]

const FEST_COLORS: Record<string, string> = {
  'eurasia-iff': 'bg-brand-50 border-brand-200 text-brand-700',
  'astana-iff': 'bg-indigo-50 border-indigo-200 text-indigo-700',
  'astana-eco-film': 'bg-emerald-50 border-emerald-200 text-emerald-700',
  'turan-film-festival': 'bg-amber-50 border-amber-200 text-amber-700',
  'almaty-film-festival': 'bg-violet-50 border-violet-200 text-violet-700',
}

// Модальное окно с деталями фильма
function FilmModal({ entry, onClose }: { entry: ArchiveEntry; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fadeInUp">
        {/* Шапка */}
        <div className="flex items-start justify-between gap-4 p-6 pb-0">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border inline-flex ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                {entry.festival}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                🏆 {entry.category}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold leading-tight">{entry.film}</h2>
            <p className="text-[var(--muted)] mt-1">реж. {entry.director}</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 p-2 rounded-xl hover:bg-[var(--hover)] transition-colors text-[var(--muted)] hover:text-[var(--fg)]"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        {/* Контент */}
        <div className="p-6">
          {/* Мета-инфо */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Globe size={12} /> Страна
              </div>
              <div className="font-medium text-sm">{entry.country}</div>
            </div>
            <div className="bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Film size={12} /> Жанр
              </div>
              <div className="font-medium text-sm">{entry.genre}</div>
            </div>
            <div className="bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Clock size={12} /> Длительность
              </div>
              <div className="font-medium text-sm">{entry.duration}</div>
            </div>
            <div className="bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Trophy size={12} className="text-amber-500" /> Год
              </div>
              <div className="font-medium text-sm">{entry.year}</div>
            </div>
          </div>

          {/* Описание */}
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-6">
            {entry.description}
          </p>

          {/* Трейлер */}
          <div>
            <div className="flex items-center gap-2 text-sm font-medium mb-3">
              <Play size={16} className="text-brand-600" />
              Трейлер
            </div>
            {entry.trailerYoutubeId ? (
              <div className="relative w-full rounded-xl overflow-hidden border border-[var(--border)]" style={{ paddingTop: '56.25%' }}>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${entry.trailerYoutubeId}?rel=0&modestbranding=1`}
                  title={`Трейлер — ${entry.film}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-10 rounded-xl bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
                <Play size={32} className="opacity-30" />
                <span className="text-sm">Трейлер пока недоступен</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ArchivePage() {
  const { t } = useLang()
  const [festFilter, setFestFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [selectedFilm, setSelectedFilm] = useState<ArchiveEntry | null>(null)

  const years = [...new Set(ARCHIVE.map(a => a.year))].sort((a, b) => b - a)
  const festivals = [...new Set(ARCHIVE.map(a => a.festival))]

  const filtered = ARCHIVE
    .filter(a => festFilter === 'all' || a.festival === festFilter)
    .filter(a => yearFilter === 'all' || a.year === Number(yearFilter))

  const groupedYears = [...new Set(filtered.map(a => a.year))].sort((a, b) => b - a)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2 flex items-center gap-2">
          <Trophy size={28} className="text-amber-500" /> {t('archiveTitle')}
        </h1>
        <p className="text-[var(--muted)]">{t('archiveDesc')}</p>
      </div>

      {/* Фильтры */}
      <div className="flex flex-wrap gap-3 mb-8 animate-fadeInUp stagger-1">
        <select
          value={yearFilter}
          onChange={e => setYearFilter(e.target.value)}
          className="select-base w-auto text-sm"
        >
          <option value="all">Все годы</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          value={festFilter}
          onChange={e => setFestFilter(e.target.value)}
          className="select-base w-auto text-sm"
        >
          <option value="all">Все фестивали</option>
          {festivals.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <span className="text-sm text-[var(--muted)] self-center">Найдено: {filtered.length}</span>
      </div>

      {/* Список по годам */}
      {groupedYears.map((year, yi) => (
        <div key={year} className={`mb-10 animate-fadeInUp stagger-${Math.min(yi + 2, 6)}`}>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-3">
            {year}<span className="h-px flex-1 bg-[var(--border)]" />
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.filter(a => a.year === year).map(entry => (
              <button
                key={entry.id}
                onClick={() => setSelectedFilm(entry)}
                className="card p-4 hover:-translate-y-0.5 transition-transform text-left w-full group cursor-pointer"
              >
                <div className={`text-xs font-medium px-2 py-0.5 rounded-full border inline-flex mb-2 ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                  {entry.festival}
                </div>
                <div className="badge bg-amber-50 text-amber-700 border border-amber-200 mb-2 block w-fit">
                  🏆 {entry.category}
                </div>
                <h3 className="font-display font-bold text-base leading-snug group-hover:text-brand-600 transition-colors">
                  {entry.film}
                </h3>
                <p className="text-sm text-[var(--muted)]">реж. {entry.director}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{entry.country}</p>
                <div className="mt-3 flex items-center gap-1 text-xs text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play size={12} /> Подробнее
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-8 pt-6 border-t border-[var(--border)]">
        <ShareButtons title="Архив победителей кинофестивалей Казахстана — KazFilmFest" />
      </div>

      {/* Модальное окно */}
      {selectedFilm && (
        <FilmModal
          entry={selectedFilm}
          onClose={() => setSelectedFilm(null)}
        />
      )}
    </div>
  )
}
