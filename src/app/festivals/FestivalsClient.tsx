'use client'
import { useState, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { FestivalCard } from '@/components/festivals/FestivalCard'
import { CITIES, GENRES, MONTHS_RU } from '@/lib/utils'
import { Search, SlidersHorizontal, Plus } from 'lucide-react'
import { useLang } from '@/lib/i18n'

const MONTHS_KZ = ['Барлық айлар', 'Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан']
const MONTHS_EN = ['All months', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const TYPES = ['ALL', 'INTERNATIONAL', 'NATIONAL', 'ECOLOGICAL', 'YOUTH', 'URBAN', 'ONLINE']

const TYPE_LABELS: Record<string, Record<string, string>> = {
  ALL:           { ru: 'Все типы',       en: 'All types',      kz: 'Барлық түрлер' },
  INTERNATIONAL: { ru: 'Международный',  en: 'International',  kz: 'Халықаралық' },
  NATIONAL:      { ru: 'Национальный',   en: 'National',       kz: 'Ұлттық' },
  ECOLOGICAL:    { ru: 'Экологический',  en: 'Ecological',     kz: 'Экологиялық' },
  YOUTH:         { ru: 'Молодёжный',     en: 'Youth',          kz: 'Жастар' },
  URBAN:         { ru: 'Городской',      en: 'Urban',          kz: 'Қалалық' },
  ONLINE:        { ru: 'Онлайн',         en: 'Online',         kz: 'Онлайн' },
}

const CITIES_ALL: Record<string, string> = {
  ru: 'Все города', en: 'All cities', kz: 'Барлық қалалар',
}

interface Props { festivals: any[] }

export function FestivalsClient({ festivals }: Props) {
  const { t, lang } = useLang()
  const { data: session } = useSession()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('ALL_CITIES')
  const [monthIdx, setMonthIdx] = useState(0)
  const [type, setType] = useState('ALL')

  const months = lang === 'kz' ? MONTHS_KZ : lang === 'en' ? MONTHS_EN : ['Все месяцы', ...MONTHS_RU.slice(1)]

  const filtered = useMemo(() => festivals.filter(f => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) && !f.description.toLowerCase().includes(search.toLowerCase())) return false
    if (city !== 'ALL_CITIES' && f.city !== city) return false
    if (monthIdx !== 0 && f.month !== monthIdx) return false
    if (type !== 'ALL' && f.type !== type) return false
    return true
  }), [festivals, search, city, monthIdx, type])

  const hasFilters = city !== 'ALL_CITIES' || monthIdx !== 0 || type !== 'ALL' || search

  const pageTitle = lang === 'kz' ? 'Қазақстанның кинофестивальдары' : lang === 'en' ? 'Film Festivals of Kazakhstan' : 'Кинофестивали Казахстана'
  const pageDesc = lang === 'kz' ? 'Барлық ірі кинофестивальдар — халықаралықтан жастар фестивальдарына дейін' : lang === 'en' ? 'All major film festivals — from international to youth' : 'Все крупные кинофестивали — от международных до молодёжных'
  const searchPlaceholder = lang === 'kz' ? 'Фестивальдарды іздеу...' : lang === 'en' ? 'Search festivals...' : 'Поиск фестивалей...'
  const foundText = lang === 'kz' ? `Табылды: ${filtered.length} фестиваль` : lang === 'en' ? `Found: ${filtered.length} festivals` : `Найдено: ${filtered.length} фестивалей`
  const resetText = lang === 'kz' ? 'Сүзгілерді қалпына келтіру' : lang === 'en' ? 'Reset filters' : 'Сбросить фильтры'
  const notFoundTitle = lang === 'kz' ? 'Фестивальдар табылмады' : lang === 'en' ? 'No festivals found' : 'Фестивали не найдены'
  const notFoundDesc = lang === 'kz' ? 'Сүзгілерді өзгертіп көріңіз' : lang === 'en' ? 'Try changing the filters' : 'Попробуйте изменить фильтры'

  const canCreate = (session?.user as any)?.role === 'ADMIN' || (session?.user as any)?.role === 'ORGANIZER'
  const createLabel = lang === 'kz' ? 'Фестиваль жасау' : lang === 'en' ? 'Create Festival' : 'Создать фестиваль'

  return (
    <div>
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title mb-2">{pageTitle}</h1>
          <p className="text-[var(--muted)]">{pageDesc}</p>
        </div>
        {canCreate && (
          <Link href="/organizer/create" className="btn-primary flex items-center gap-2 shrink-0">
            <Plus size={16} /> {createLabel}
          </Link>
        )}
      </div>

      <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-48 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2">
            <Search size={16} className="text-[var(--muted)] shrink-0" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm outline-none flex-1 placeholder:text-[var(--muted)]"
            />
          </div>

          <select value={city} onChange={e => setCity(e.target.value)} className="select-base flex-1 min-w-36" aria-label={t('filterCityLabel')}>
            <option value="ALL_CITIES">{CITIES_ALL[lang]}</option>
            {CITIES.slice(1).map(c => <option key={c}>{c}</option>)}
          </select>

          <select value={monthIdx} onChange={e => setMonthIdx(Number(e.target.value))} className="select-base flex-1 min-w-40" aria-label={t('filterMonthLabel')}>
            {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>

          <select value={type} onChange={e => setType(e.target.value)} className="select-base flex-1 min-w-40" aria-label={t('filterTypeLabel')}>
            {TYPES.map(tp => <option key={tp} value={tp}>{TYPE_LABELS[tp][lang]}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
          <span className="text-xs text-[var(--muted)]">
            <SlidersHorizontal size={12} className="inline mr-1" />
            {foundText}
          </span>
          {hasFilters && (
            <button
              onClick={() => { setCity('ALL_CITIES'); setMonthIdx(0); setType('ALL'); setSearch('') }}
              className="text-xs text-brand-500 hover:text-brand-700 font-medium"
            >
              {resetText}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-[var(--muted)]">
          <p className="text-4xl mb-3">🎬</p>
          <p className="font-semibold">{notFoundTitle}</p>
          <p className="text-sm mt-1">{notFoundDesc}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Заголовок для экранных дикторов: у карточек h3, им нужен h2 выше */}
          <h2 className="sr-only">{foundText}</h2>
          {filtered.map(f => <FestivalCard key={f.id} festival={f} />)}
        </div>
      )}
    </div>
  )
}
