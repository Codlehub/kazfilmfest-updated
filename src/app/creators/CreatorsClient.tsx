'use client'
// src/app/creators/CreatorsClient.tsx
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Users, Plus } from 'lucide-react'

const COLORS = ['#FAECE7', '#E6F1FB', '#E1F5EE', '#EEEDFE', '#FAEEDA']
const TEXT_COLORS = ['#993C1D', '#0C447C', '#085041', '#3C3489', '#633806']

interface Props { profiles: any[] }

export function CreatorsClient({ profiles }: Props) {
  const { data: session } = useSession()
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ speciality: 'Режиссёр', level: 'Начинающий', needs: '', lookingFor: '', portfolio: '' })
  const [saving, setSaving] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session) { toast.error('Войдите для создания профиля'); router.push('/auth/login'); return }
    setSaving(true)
    const res = await fetch('/api/creators', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (res.ok) { toast.success('Профиль создан!'); setShowForm(false); router.refresh() }
    else toast.error('Ошибка при сохранении')
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-[var(--muted)]">{profiles.length} авторов на платформе</p>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus size={16} /> Создать профиль
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className="card p-6 mb-6 space-y-4">
          <h3 className="font-semibold">Создать профиль автора</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">Специализация</label>
              <select value={form.speciality} onChange={e => set('speciality', e.target.value)} className="select-base">
                {['Режиссёр','Сценарист','Оператор','Продюсер','Монтажёр','Звукорежиссёр','Аниматор'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">Уровень</label>
              <select value={form.level} onChange={e => set('level', e.target.value)} className="select-base">
                {['Начинающий','Любитель','Независимый','Профессионал'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Что вам нужно?</label>
            <input value={form.needs} onChange={e => set('needs', e.target.value)} className="input-base" placeholder="Ментор, команда, финансирование..." />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Ссылка на портфолио</label>
            <input value={form.portfolio} onChange={e => set('portfolio', e.target.value)} type="url" className="input-base" placeholder="https://..." />
          </div>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Сохраняю...' : 'Создать профиль'}</button>
        </form>
      )}

      {profiles.length === 0 ? (
        <div className="text-center py-16">
          <Users size={40} className="text-[var(--muted)] mx-auto mb-3 opacity-30" />
          <p className="text-[var(--muted)]">Пока нет профилей. Создайте первый!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {profiles.map((p, i) => {
            const bg = COLORS[i % COLORS.length]
            const tc = TEXT_COLORS[i % TEXT_COLORS.length]
            return (
              <div key={p.id} className="card p-5 flex gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0" style={{ background: bg, color: tc }}>
                  {p.user.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{p.user.name}</div>
                  {p.user.bio && <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{p.user.bio}</p>}
                  <div className="flex flex-wrap gap-1 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-[var(--border)] text-[var(--muted)]">{p.speciality}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-[var(--border)] text-[var(--muted)]">{p.level}</span>
                    {p.user.city && <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-[var(--border)] text-[var(--muted)]">📍 {p.user.city}</span>}
                  </div>
                  {p.needs?.length > 0 && (
                    <div className="text-xs text-brand-600 mt-1.5">Нужно: {Array.isArray(p.needs) ? p.needs.join(', ') : p.needs}</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
