'use client'
// src/components/organizer/FestivalMainFields.tsx
import { useState } from 'react'
import { Calendar, Film, X } from 'lucide-react'
import { CITY_COORDS, FESTIVAL_TYPES, GENRES } from '@/lib/festival-options'

export type FestivalMain = {
  name: string
  nameKz: string
  description: string
  city: string
  startDate: string
  endDate: string
  deadline: string
  type: string
  genre: string[]
  website: string
  isOnline: boolean
  isFeatured: boolean
}

export const EMPTY_FESTIVAL: FestivalMain = {
  name: '', nameKz: '', description: '', city: 'Алматы', startDate: '', endDate: '', deadline: '',
  type: 'NATIONAL', genre: [], website: '', isOnline: false, isFeatured: false,
}

export function Field({ label, required, className, children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className || ''}`}>
      <span className="block text-sm font-medium mb-1">{label}{required && <span className="text-red-500"> *</span>}</span>
      {children}
    </label>
  )
}

// Название, даты, город и жанры: общая часть создания и редактора
export function FestivalMainFields({ value, onChange, isAdmin }: { value: FestivalMain; onChange: (patch: Partial<FestivalMain>) => void; isAdmin: boolean }) {
  const [ownGenre, setOwnGenre] = useState('')
  const cities = Array.from(new Set([...Object.keys(CITY_COORDS), value.city]))
  const genres = Array.from(new Set([...GENRES, ...value.genre]))

  const toggleGenre = (g: string) =>
    onChange({ genre: value.genre.includes(g) ? value.genre.filter(x => x !== g) : [...value.genre, g] })
  const addOwnGenre = () => {
    const g = ownGenre.trim()
    if (g && !value.genre.includes(g)) onChange({ genre: [...value.genre, g] })
    setOwnGenre('')
  }

  return (
    <>
      <section className="card p-6 space-y-4">
        <h2 className="font-display font-bold text-lg flex items-center gap-2"><Film size={18} className="text-brand-500" aria-hidden /> Основное</h2>
        <Field label="Название" required>
          <input value={value.name} onChange={e => onChange({ name: e.target.value })} className="input-base" placeholder="Например: Turan Film Festival" />
        </Field>
        <Field label="Название на казахском">
          <input value={value.nameKz} onChange={e => onChange({ nameKz: e.target.value })} className="input-base" />
        </Field>
        <Field label="Описание" required>
          <textarea value={value.description} onChange={e => onChange({ description: e.target.value })} rows={5} className="input-base" placeholder="3–5 предложений: что за фестиваль, для кого, чем отличается" />
        </Field>
        <Field label="Тип фестиваля">
          <select value={value.type} onChange={e => onChange({ type: e.target.value })} className="select-base">
            {FESTIVAL_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>
        <fieldset>
          <legend className="text-sm font-medium mb-2">Жанры<span className="text-red-500"> *</span></legend>
          <div className="flex flex-wrap gap-2">
            {genres.map(g => {
              const on = value.genre.includes(g)
              return (
                <button key={g} type="button" aria-pressed={on} onClick={() => toggleGenre(g)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${on ? 'bg-brand-600 text-white border-brand-600' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:border-brand-400'}`}>
                  {on && <X size={12} className="inline mr-1" aria-hidden />}{g}
                </button>
              )
            })}
          </div>
          <div className="flex gap-2 mt-3">
            <input value={ownGenre} onChange={e => setOwnGenre(e.target.value)} maxLength={50}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addOwnGenre() } }}
              className="input-base" placeholder="Другой жанр" aria-label="Другой жанр" />
            <button type="button" onClick={addOwnGenre} className="btn-outline shrink-0">Добавить</button>
          </div>
        </fieldset>
      </section>

      <section className="card p-6 space-y-4">
        <h2 className="font-display font-bold text-lg flex items-center gap-2"><Calendar size={18} className="text-brand-500" aria-hidden /> Место и даты</h2>
        <Field label="Город" required>
          <select value={value.city} onChange={e => onChange({ city: e.target.value })} className="select-base">
            {cities.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Начало" required>
            <input type="date" value={value.startDate} onChange={e => onChange({ startDate: e.target.value })} className="input-base" />
          </Field>
          <Field label="Конец">
            <input type="date" value={value.endDate} min={value.startDate} onChange={e => onChange({ endDate: e.target.value })} className="input-base" />
          </Field>
          <Field label="Дедлайн заявок">
            <input type="date" value={value.deadline} max={value.endDate || value.startDate} onChange={e => onChange({ deadline: e.target.value })} className="input-base" />
            <span className="block text-xs text-[var(--muted)] mt-1">Приём закроется сам в 23:59 этого дня по времени Астаны</span>
          </Field>
        </div>
        <Field label="Сайт фестиваля">
          <input type="url" value={value.website} onChange={e => onChange({ website: e.target.value })} className="input-base" placeholder="https://festival.kz" />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={value.isOnline} onChange={e => onChange({ isOnline: e.target.checked })} /> Есть онлайн-показы
        </label>
        {isAdmin && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.isFeatured} onChange={e => onChange({ isFeatured: e.target.checked })} /> Показывать среди главных на первой странице
          </label>
        )}
      </section>
    </>
  )
}
