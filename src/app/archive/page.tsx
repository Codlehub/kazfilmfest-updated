'use client'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { Trophy, X, Play, Clock } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { createPortal } from 'react-dom'

const ARCHIVE = [
  {
    id: '1', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов',
    category: 'Гран-при', country: 'Казахстан',
    genre: 'Драма', duration: '112 мин',
    description: 'История о казахском пастухе, который борется за сохранение традиционного уклада жизни перед лицом стремительной урбанизации. Фильм исследует конфликт между корнями и прогрессом через призму одной семьи в бескрайних степях Центрального Казахстана.',
    trailerYoutubeId: 'of7dFk5Uc-w',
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

// ─── YouTube превью ────────────────────────────────────────────────────────────
function TrailerButton({ youtubeId }: { youtubeId: string }) {
  if (!youtubeId) {
    return (
      <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
        <Play size={18} className="opacity-30" />
        <span className="text-sm">Трейлер недоступен</span>
      </div>
    )
  }

  return (
    <a
      href={`https://www.youtube.com/watch?v=${youtubeId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-medium transition-colors min-h-[44px]"
    >
      <img
        src={`https://img.youtube.com/vi/${youtubeId}/default.jpg`}
        alt=""
        className="w-8 h-6 object-cover rounded opacity-80"
        loading="lazy"
      />
      <Play size={18} />
      Смотреть трейлер
    </a>
  )
}

// ─── Модалка ──────────────────────────────────────────────────────────────────
function FilmModal({ entry, onClose }: { entry: ArchiveEntry; onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  // Монтируем только на клиенте (SSR-safe)
  useEffect(() => { setMounted(true) }, [])

  // Блокируем скролл страницы — сохраняем scrollY чтобы не прыгало
  useEffect(() => {
    const scrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
      window.scrollTo(0, scrollY)
    }
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    firstFocusable?.focus()
  }, [mounted])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus() }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }, [])

  const modal = (
    // Portal-обёртка — position:fixed всегда от viewport, не от родителя
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={entry.film}
    >
      <div
        ref={modalRef}
        onKeyDown={handleKeyDown}
        style={{ WebkitOverflowScrolling: 'touch' as any }}
        className="
          bg-white border border-[var(--border)]
          w-full sm:max-w-2xl
          rounded-t-2xl sm:rounded-2xl
          max-h-[85dvh] sm:max-h-[88vh]
          overflow-y-auto overscroll-contain
          shadow-2xl
        "
        // Останавливаем всплытие тача — скролл внутри модалки не скроллит страницу
        onTouchMove={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-[var(--border)]" />
        </div>

        {/* Шапка */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
            {entry.festival}
          </span>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[var(--subtle)] flex items-center justify-center hover:bg-[var(--border)] transition-colors min-w-[44px] min-h-[44px]"
            aria-label="Закрыть"
          >
            <X size={18} />
          </button>
        </div>

        {/* Контент */}
        <div className="p-4 sm:p-6 sm:grid sm:grid-cols-[1fr_auto] sm:gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                🏆 {entry.category}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
                {entry.genre}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
                {entry.country}
              </span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight mb-1">{entry.film}</h2>
            <p className="text-sm text-[var(--muted)] mb-4">реж. {entry.director}</p>
            <p className="text-base leading-relaxed text-[var(--muted)] mb-5">{entry.description}</p>
            <TrailerButton youtubeId={entry.trailerYoutubeId} />
          </div>

          <div className="mt-4 sm:mt-0 sm:w-36 flex sm:flex-col gap-2">
            <div className="flex-1 sm:flex-none bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Clock size={12} /><span>Длительность</span>
              </div>
              <div className="font-medium text-sm">{entry.duration}</div>
            </div>
            <div className="flex-1 sm:flex-none bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Trophy size={12} className="text-amber-500" /><span>Год</span>
              </div>
              <div className="font-medium text-sm">{entry.year}</div>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-[var(--border)]">
          <ShareButtons title={`${entry.film} — KazFilmFest`} />
        </div>
      </div>
    </div>
  )

  // Рендерим прямо в body — не зависит от скролла и трансформов родителя
  if (!mounted) return null
  return createPortal(modal, document.body)
}
// ─── Карточка фильма ──────────────────────────────────────────────────────────
function FilmCard({ entry, onClick }: { entry: ArchiveEntry; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="card p-4 hover:-translate-y-0.5 active:scale-[0.98] transition-transform text-left w-full group cursor-pointer min-h-[44px]"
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
  )
}

// ─── Главная страница ─────────────────────────────────────────────────────────
export default function ArchivePage() {
  const { t } = useLang()
  const [festFilter, setFestFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [selectedFilm, setSelectedFilm] = useState<ArchiveEntry | null>(null)

  // Стабильный колбек для закрытия модалки
  const handleClose = useCallback(() => setSelectedFilm(null), [])

  // Уникальные годы и фестивали — вычисляем один раз
  const years = useMemo(
    () => [...new Set(ARCHIVE.map(a => a.year))].sort((a, b) => b - a),
    []
  )
  const festivals = useMemo(
    () => [...new Set(ARCHIVE.map(a => a.festival))],
    []
  )

  // Фильтрация — пересчитывается только при смене фильтров
  const filtered = useMemo(
    () =>
      ARCHIVE
        .filter(a => festFilter === 'all' || a.festival === festFilter)
        .filter(a => yearFilter === 'all' || a.year === Number(yearFilter)),
    [festFilter, yearFilter]
  )

  // Уникальные годы в отфильтрованном наборе
  const groupedYears = useMemo(
    () => [...new Set(filtered.map(a => a.year))].sort((a, b) => b - a),
    [filtered]
  )

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2 flex items-center gap-2">
          <Trophy size={28} className="text-amber-500" /> {t('archiveTitle')}
        </h1>
        <p className="text-[var(--muted)]">{t('archiveDesc')}</p>
      </div>

      {/* Фильтры:
          — мобильный: flex-col, полная ширина селектов
          — sm+: flex-row как было */}
      <div
        className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-8 animate-fadeInUp stagger-1"
        role="group"
        aria-label="Фильтры архива"
      >
        <select
          value={yearFilter}
          onChange={e => setYearFilter(e.target.value)}
          className="select-base w-full sm:w-auto text-sm min-h-[44px]"
          aria-label="Фильтр по году"
        >
          <option value="all">Все годы</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          value={festFilter}
          onChange={e => setFestFilter(e.target.value)}
          className="select-base w-full sm:w-auto text-sm min-h-[44px]"
          aria-label="Фильтр по фестивалю"
        >
          <option value="all">Все фестивали</option>
          {festivals.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <span className="text-sm text-[var(--muted)] sm:self-center">
          Найдено: {filtered.length}
        </span>
      </div>

      {/* Пустое состояние */}
      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--muted)]">
          <Trophy size={40} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium">Ничего не найдено</p>
          <p className="text-sm mt-1">Попробуйте изменить фильтры</p>
        </div>
      )}

      {/* Список по годам */}
      {groupedYears.map((year, yi) => (
        <div key={year} className={`mb-10 animate-fadeInUp stagger-${Math.min(yi + 2, 6)}`}>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-3">
            {year}
            <span className="h-px flex-1 bg-[var(--border)]" />
          </h2>
          {/* Сетка:
              — 1 колонка на мобильном
              — 2 на sm
              — 3 на lg
              — 4 на xl (широкие десктопы) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered
              .filter(a => a.year === year)
              .map(entry => (
                <FilmCard
                  key={entry.id}
                  entry={entry}
                  onClick={() => setSelectedFilm(entry)}
                />
              ))}
          </div>
        </div>
      ))}

      <div className="mt-8 pt-6 border-t border-[var(--border)]">
        <ShareButtons title="Архив победителей кинофестивалей Казахстана — KazFilmFest" />
      </div>

      {/* Модалка — рендерится только когда выбран фильм */}
      {selectedFilm && (
        <FilmModal
          entry={selectedFilm}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
