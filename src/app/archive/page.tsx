'use client'
import { useState } from 'react'
import { Trophy, Filter } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'

const ARCHIVE = [
  // 2024
  { id: '1', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024, winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов', category: 'Гран-при', country: 'Казахстан' },
  { id: '2', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024, winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова', category: 'Лучший документальный', country: 'Казахстан' },
  { id: '3', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2024, winner: 'Zhang Wei', film: 'The Silk Road Chronicles', director: 'Zhang Wei', category: 'Лучший копродукционный', country: 'Китай/Казахстан' },
  { id: '4', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2024, winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова', category: 'Гран-при', country: 'Казахстан' },
  { id: '5', festival: 'Turan Film Festival', festivalId: 'turan-film-festival', year: 2024, winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов', category: 'Гран-при Тюркского мира', country: 'Казахстан' },
  // 2023
  { id: '6', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023, winner: 'Yermek Tursunov', film: 'Son of the Nomad', director: 'Yermek Tursunov', category: 'Гран-при', country: 'Казахстан/Франция' },
  { id: '7', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023, winner: 'Адиль Ахметов', film: 'Кочевник XXI', director: 'Адиль Ахметов', category: 'Лучший казахский фильм', country: 'Казахстан' },
  { id: '8', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2023, winner: 'Сабира Тасова', film: 'Прощай, Аральское море', director: 'Сабира Тасова', category: 'Лучший дебют', country: 'Казахстан' },
  { id: '9', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2023, winner: 'Максат Алибеков', film: 'Последние пастбища', director: 'Максат Алибеков', category: 'Гран-при', country: 'Казахстан' },
  { id: '10', festival: 'Almaty Film Festival', festivalId: 'almaty-film-festival', year: 2023, winner: 'Дина Смаилова', film: 'Огни Алматы', director: 'Дина Смаилова', category: 'Лучший дебют', country: 'Казахстан' },
  // 2022
  { id: '11', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022, winner: 'Рустем Абенов', film: 'Алатау', director: 'Рустем Абенов', category: 'Гран-при', country: 'Казахстан' },
  { id: '12', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022, winner: 'Назгуль Сарикова', film: 'Женщины степей', director: 'Назгуль Сарикова', category: 'Лучшая режиссура', country: 'Казахстан' },
  { id: '13', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2022, winner: 'Тимур Бекмамбетов', film: 'Nomad Digital', director: 'Тимур Бекмамбетов', category: 'Инновационный фильм', country: 'Казахстан/США' },
  // 2021
  { id: '14', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2021, winner: 'Дарежан Омирбаев', film: 'Шахматист', director: 'Дарежан Омирбаев', category: 'Гран-при', country: 'Казахстан' },
  { id: '15', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2021, winner: 'Алия Нурова', film: 'Вода в пустыне', director: 'Алия Нурова', category: 'Гран-при', country: 'Казахстан' },
]

const FEST_COLORS: Record<string, string> = {
  'eurasia-iff': 'bg-brand-50 border-brand-200 text-brand-700',
  'astana-iff': 'bg-indigo-50 border-indigo-200 text-indigo-700',
  'astana-eco-film': 'bg-emerald-50 border-emerald-200 text-emerald-700',
  'turan-film-festival': 'bg-amber-50 border-amber-200 text-amber-700',
  'almaty-film-festival': 'bg-violet-50 border-violet-200 text-violet-700',
}

export default function ArchivePage() {
  const { t } = useLang()
  const [festFilter, setFestFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')

  const years = [...new Set(ARCHIVE.map(a => a.year))].sort((a,b) => b - a)
  const festivals = [...new Set(ARCHIVE.map(a => a.festival))]

  const filtered = ARCHIVE
    .filter(a => festFilter === 'all' || a.festival === festFilter)
    .filter(a => yearFilter === 'all' || a.year === Number(yearFilter))

  const groupedYears = [...new Set(filtered.map(a => a.year))].sort((a,b) => b - a)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2 flex items-center gap-2">
          <Trophy size={28} className="text-amber-500"/> {t('archiveTitle')}
        </h1>
        <p className="text-[var(--muted)]">{t('archiveDesc')}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8 animate-fadeInUp stagger-1">
        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="select-base w-auto text-sm">
          <option value="all">Все годы</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={festFilter} onChange={e => setFestFilter(e.target.value)} className="select-base w-auto text-sm">
          <option value="all">Все фестивали</option>
          {festivals.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <span className="text-sm text-[var(--muted)] self-center">Найдено: {filtered.length}</span>
      </div>

      {groupedYears.map((year, yi) => (
        <div key={year} className={`mb-10 animate-fadeInUp stagger-${Math.min(yi+2,6)}`}>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-3">
            {year}<span className="h-px flex-1 bg-[var(--border)]"/>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.filter(a => a.year === year).map(entry => (
              <div key={entry.id} className="card p-4 hover:-translate-y-0.5 transition-transform">
                <div className={`text-xs font-medium px-2 py-0.5 rounded-full border inline-flex mb-2 ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                  {entry.festival}
                </div>
                <div className="badge bg-amber-50 text-amber-700 border border-amber-200 mb-2 block w-fit">
                  🏆 {entry.category}
                </div>
                <h3 className="font-display font-bold text-base leading-snug">{entry.film}</h3>
                <p className="text-sm text-[var(--muted)]">реж. {entry.director}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{entry.country}</p>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-8 pt-6 border-t border-[var(--border)]">
        <ShareButtons title="Архив победителей кинофестивалей Казахстана — KazFilmFest"/>
      </div>
    </div>
  )
}
