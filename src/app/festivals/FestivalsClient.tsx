'use client'
// src/app/festivals/FestivalsClient.tsx
import { useState, useMemo } from 'react'
import { FestivalCard } from '@/components/festivals/FestivalCard'
import { CITIES, GENRES, MONTHS_RU } from '@/lib/utils'
import { Search, SlidersHorizontal } from 'lucide-react'

const MONTHS = ['Все месяцы', ...MONTHS_RU.slice(1)]
const TYPES = ['Все типы', 'INTERNATIONAL', 'NATIONAL', 'ECOLOGICAL', 'YOUTH', 'URBAN', 'ONLINE']
const TYPE_LABELS: Record<string, string> = {
  INTERNATIONAL: 'Международный', NATIONAL: 'Национальный',
  ECOLOGICAL: 'Экологический', YOUTH: 'Молодёжный', URBAN: 'Городской', ONLINE: 'Онлайн'
}

interface Props {
  festivals: any[]
}

export function FestivalsClient({ festivals }: Props) {
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('Все города')
  const [month, setMonth] = useState('Все месяцы')
  const [type, setType] = useState('Все типы')

  const filtered = useMemo(() => festivals.filter(f => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) && !f.description.toLowerCase().includes(search.toLowerCase())) return false
    if (city !== 'Все города' && f.city !== city) return false
    if (month !== 'Все месяцы' && MONTHS_RU[f.month] !== month) return false
    if (type !== 'Все типы' && f.type !== type) return false
    return true
  }), [festivals, search, city, month, type])

  return (
    <div>
      {/* Filters */}
      <div className="bg-white border border-[var(--border)] rounded-2xl p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-48 bg-surface rounded-xl px-3 py-2">
            <Search size={16} className="text-[var(--muted)] shrink-0" />
            <input
              type="text"
              placeholder="Поиск фестивалей..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm outline-none flex-1 placeholder:text-[var(--muted)]"
            />
          </div>

          <select value={city} onChange={e => setCity(e.target.value)} className="select-base flex-1 min-w-36">
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <select value={month} onChange={e => setMonth(e.target.value)} className="select-base flex-1 min-w-40">
            {MONTHS.map(m => <option key={m}>{m}</option>)}
          </select>

          <select value={type} onChange={e => setType(e.target.value)} className="select-base flex-1 min-w-40">
            {TYPES.map(t => <option key={t} value={t}>{t === 'Все типы' ? t : TYPE_LABELS[t]}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
          <span className="text-xs text-[var(--muted)]">
            <SlidersHorizontal size={12} className="inline mr-1" />
            Найдено: {filtered.length} фестивалей
          </span>
          {(city !== 'Все города' || month !== 'Все месяцы' || type !== 'Все типы' || search) && (
            <button
              onClick={() => { setCity('Все города'); setMonth('Все месяцы'); setType('Все типы'); setSearch('') }}
              className="text-xs text-brand-500 hover:text-brand-700 font-medium"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-[var(--muted)]">
          <p className="text-4xl mb-3">🎬</p>
          <p className="font-semibold">Фестивали не найдены</p>
          <p className="text-sm mt-1">Попробуйте изменить фильтры</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(f => <FestivalCard key={f.id} festival={f} />)}
        </div>
      )}
    </div>
  )
}
