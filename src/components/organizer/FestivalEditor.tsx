'use client'
// src/components/organizer/FestivalEditor.tsx
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Clapperboard, ExternalLink, ListOrdered, Plus, Save, Trash2, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { SCHEDULE_TYPES } from '@/lib/festival-options'
import { Field, FestivalMain, FestivalMainFields } from './FestivalMainFields'
import { ImageField } from './ImageField'

type Keyed = { key: number }
type ScheduleRow = Keyed & { date: string; time: string; title: string; description: string; venue: string; type: string }
type JuryRow = Keyed & { name: string; role: string; country: string; bio: string; photo: string }
export type CatalogFilm = { id: string; title: string; director: string; year: number; country: string[]; synopsis: string | null; poster: string | null; trailer: string | null }
type FilmRow = Keyed & { filmId: string | null; title: string; director: string; year: string; country: string; synopsis: string; poster: string; trailer: string; section: string; award: string }

type EditorForm = { main: FestivalMain; cover: string; schedule: ScheduleRow[]; jury: JuryRow[]; films: FilmRow[] }

let nextKey = 1
const day = (v: string | null) => v ? v.slice(0, 10) : ''
const filmFields = (f: CatalogFilm) => ({
  filmId: f.id, title: f.title, director: f.director, year: String(f.year), country: f.country.join(', '),
  synopsis: f.synopsis || '', poster: f.poster || '', trailer: f.trailer || '',
})

// Ответ сервера → состояние формы
function toForm(f: any): EditorForm {
  return {
    main: {
      name: f.name, nameKz: f.nameKz || '', description: f.description, city: f.city, startDate: day(f.startDate),
      endDate: day(f.endDate), deadline: day(f.deadline), type: f.type, genre: f.genre, website: f.website || '',
      isOnline: f.isOnline, isFeatured: f.isFeatured,
    },
    cover: f.coverImage || '',
    schedule: f.schedule.map((s: any): ScheduleRow => ({ key: nextKey++, date: day(s.date), time: s.time, title: s.title, description: s.description || '', venue: s.venue || '', type: s.type || '' })),
    jury: f.jury.map((j: any): JuryRow => ({ key: nextKey++, name: j.name, role: j.role, country: j.country || '', bio: j.bio || '', photo: j.photo || '' })),
    films: f.films.map((x: any): FilmRow => ({ key: nextKey++, ...filmFields(x.film), section: x.section || '', award: x.award || '' })),
  }
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="p-2 text-[var(--muted)] hover:text-red-600 shrink-0"><Trash2 size={16} /></button>
}

export function FestivalEditor({ festival, catalog, isAdmin }: { festival: any; catalog: CatalogFilm[]; isAdmin: boolean }) {
  const router = useRouter()
  const [form, setForm] = useState(() => toForm(festival))
  const [updatedAt, setUpdatedAt] = useState<string>(festival.updatedAt)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)

  // Несохранённые правки не должны пропасть от случайно закрытой вкладки
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const patch = (p: Partial<EditorForm>) => { setForm(f => ({ ...f, ...p })); setDirty(true) }
  const editRow = <K extends 'schedule' | 'jury' | 'films'>(list: K, key: number, p: Partial<EditorForm[K][number]>) => {
    setForm(f => ({ ...f, [list]: (f[list] as Keyed[]).map(r => r.key === key ? { ...r, ...p } : r) }))
    setDirty(true)
  }
  const removeRow = (list: 'schedule' | 'jury' | 'films', key: number) => {
    setForm(f => ({ ...f, [list]: (f[list] as Keyed[]).filter(r => r.key !== key) }))
    setDirty(true)
  }

  const addSchedule = () => {
    const last = form.schedule[form.schedule.length - 1]
    patch({ schedule: [...form.schedule, { key: nextKey++, date: last?.date || form.main.startDate, time: '', title: '', description: '', venue: last?.venue || '', type: 'screening' }] })
  }
  const addJury = () => patch({ jury: [...form.jury, { key: nextKey++, name: '', role: form.jury.length ? 'Член жюри' : 'Председатель жюри', country: '', bio: '', photo: '' }] })
  const addFilm = (film?: CatalogFilm) => patch({
    films: [...form.films, {
      key: nextKey++, section: '', award: '',
      ...(film ? filmFields(film) : { filmId: null, title: '', director: '', year: String(new Date().getFullYear()), country: '', synopsis: '', poster: '', trailer: '' }),
    }],
  })

  const save = async () => {
    setBusy(true)
    try {
      const res = await fetch(`/api/festivals/${festival.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form.main, coverImage: form.cover, updatedAt, jury: form.jury, films: form.films,
          schedule: form.schedule.map(s => ({ ...s, type: s.type || null })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Не удалось сохранить')
      setForm(toForm(data.festival))
      setUpdatedAt(data.festival.updatedAt)
      setDirty(false)
      toast.success('Сохранено')
      router.refresh()
    } catch (e: any) {
      toast.error(e.message, { duration: 7000 })
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!confirm(`Удалить «${form.main.name}» вместе с программой и жюри? Отменить это нельзя.`)) return
    setBusy(true)
    try {
      const res = await fetch(`/api/festivals/${festival.id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Не удалось удалить')
      setDirty(false)
      toast.success('Фестиваль удалён')
      router.push('/festivals')
    } catch (e: any) {
      toast.error(e.message, { duration: 7000 })
      setBusy(false)
    }
  }

  const available = catalog.filter(c => !form.films.some(f => f.filmId === c.id))

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link href={isAdmin ? '/admin' : '/festivals'} className="inline-flex items-center gap-2 text-sm text-[var(--muted)] mb-6"><ArrowLeft size={16} aria-hidden /> Назад</Link>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <h1 className="font-display text-3xl font-bold">Редактор фестиваля</h1>
        <Link href={`/festivals/${festival.slug}`} target="_blank" className="text-sm text-brand-600 underline inline-flex items-center gap-1">Страница фестиваля <ExternalLink size={13} aria-hidden /></Link>
      </div>

      <div className="space-y-6">
        <section className="card p-6">
          <ImageField festivalId={festival.id} label="Обложка" value={form.cover} onChange={cover => patch({ cover })} />
        </section>

        <FestivalMainFields value={form.main} isAdmin={isAdmin} onChange={p => patch({ main: { ...form.main, ...p } })} />

        <section className="card p-6">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-4"><ListOrdered size={18} className="text-brand-500" aria-hidden /> Программа</h2>
          <div className="space-y-4">
            {form.schedule.map((s, i) => (
              <fieldset key={s.key} className="border border-[var(--border)] rounded-xl p-4">
                <legend className="sr-only">Событие {i + 1}</legend>
                <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
                  <Field label="Дата" required><input type="date" value={s.date} onChange={e => editRow('schedule', s.key, { date: e.target.value })} className="input-base" /></Field>
                  <Field label="Время" required><input type="time" value={s.time} onChange={e => editRow('schedule', s.key, { time: e.target.value })} className="input-base" /></Field>
                  <Field label="Вид">
                    <select value={s.type} onChange={e => editRow('schedule', s.key, { type: e.target.value })} className="select-base">
                      <option value="">Не указан</option>
                      {SCHEDULE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </Field>
                  <div className="justify-self-end"><RemoveButton label={`Убрать событие ${i + 1}`} onClick={() => removeRow('schedule', s.key)} /></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 mt-3">
                  <Field label="Событие" required><input value={s.title} onChange={e => editRow('schedule', s.key, { title: e.target.value })} className="input-base" /></Field>
                  <Field label="Место"><input value={s.venue} onChange={e => editRow('schedule', s.key, { venue: e.target.value })} className="input-base" /></Field>
                  <Field label="Описание" className="sm:col-span-2"><input value={s.description} onChange={e => editRow('schedule', s.key, { description: e.target.value })} className="input-base" /></Field>
                </div>
              </fieldset>
            ))}
          </div>
          <button type="button" onClick={addSchedule} className="btn-outline mt-4"><Plus size={14} aria-hidden /> Добавить событие</button>
        </section>

        <section className="card p-6">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-4"><Users size={18} className="text-brand-500" aria-hidden /> Жюри</h2>
          <div className="space-y-4">
            {form.jury.map((j, i) => (
              <fieldset key={j.key} className="border border-[var(--border)] rounded-xl p-4 flex flex-wrap sm:flex-nowrap gap-4">
                <legend className="sr-only">Член жюри {i + 1}</legend>
                <ImageField festivalId={festival.id} label="Фото" shape="square" value={j.photo} onChange={photo => editRow('jury', j.key, { photo })} />
                <div className="grid sm:grid-cols-2 gap-3 flex-1 min-w-[200px]">
                  <Field label="Имя и фамилия" required><input value={j.name} onChange={e => editRow('jury', j.key, { name: e.target.value })} className="input-base" /></Field>
                  <Field label="Роль" required><input value={j.role} onChange={e => editRow('jury', j.key, { role: e.target.value })} className="input-base" /></Field>
                  <Field label="Страна"><input value={j.country} onChange={e => editRow('jury', j.key, { country: e.target.value })} className="input-base" /></Field>
                  <Field label="О человеке" className="sm:col-span-2"><textarea rows={2} value={j.bio} onChange={e => editRow('jury', j.key, { bio: e.target.value })} className="input-base" /></Field>
                </div>
                <div><RemoveButton label={`Убрать из жюри: ${j.name || i + 1}`} onClick={() => removeRow('jury', j.key)} /></div>
              </fieldset>
            ))}
          </div>
          <button type="button" onClick={addJury} className="btn-outline mt-4"><Plus size={14} aria-hidden /> Добавить члена жюри</button>
        </section>

        <section className="card p-6">
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-1"><Clapperboard size={18} className="text-brand-500" aria-hidden /> Фильмы</h2>
          <p className="text-sm text-[var(--muted)] mb-4">Новый фильм появится и в общем каталоге «Фильмы». Если убрать его отсюда, в каталоге он останется.</p>
          <div className="space-y-4">
            {form.films.map((f, i) => {
              // Фильм из каталога виден на всём сайте, менять его данные может только админ
              const locked = !!f.filmId && !isAdmin
              const set = (p: Partial<FilmRow>) => editRow('films', f.key, p)
              return (
                <fieldset key={f.key} className="border border-[var(--border)] rounded-xl p-4 flex flex-wrap sm:flex-nowrap gap-4">
                  <legend className="sr-only">Фильм {i + 1}</legend>
                  {!locked && <ImageField festivalId={festival.id} label="Постер" shape="poster" value={f.poster} onChange={poster => set({ poster })} />}
                  <div className="grid sm:grid-cols-2 gap-3 flex-1 min-w-[200px]">
                    {locked ? (
                      <p className="sm:col-span-2 text-sm"><b>{f.title}</b><br /><span className="text-[var(--muted)]">{f.director} · {f.year}</span></p>
                    ) : (
                      <>
                        <Field label="Название" required><input value={f.title} onChange={e => set({ title: e.target.value })} className="input-base" /></Field>
                        <Field label="Режиссёр" required><input value={f.director} onChange={e => set({ director: e.target.value })} className="input-base" /></Field>
                        <Field label="Год" required><input type="number" value={f.year} onChange={e => set({ year: e.target.value })} className="input-base" /></Field>
                        <Field label="Страны через запятую"><input value={f.country} onChange={e => set({ country: e.target.value })} className="input-base" /></Field>
                        <Field label="Описание" className="sm:col-span-2"><textarea rows={2} value={f.synopsis} onChange={e => set({ synopsis: e.target.value })} className="input-base" /></Field>
                        <Field label="Ссылка на трейлер" className="sm:col-span-2"><input type="url" value={f.trailer} onChange={e => set({ trailer: e.target.value })} className="input-base" placeholder="https://youtube.com/…" /></Field>
                      </>
                    )}
                    <Field label="Секция"><input value={f.section} onChange={e => set({ section: e.target.value })} className="input-base" placeholder="Основной конкурс" /></Field>
                    <Field label="Награда"><input value={f.award} onChange={e => set({ award: e.target.value })} className="input-base" placeholder="Если фильм победил" /></Field>
                  </div>
                  <div><RemoveButton label={`Убрать фильм: ${f.title || i + 1}`} onClick={() => removeRow('films', f.key)} /></div>
                </fieldset>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            <button type="button" onClick={() => addFilm()} className="btn-outline"><Plus size={14} aria-hidden /> Новый фильм</button>
            {available.length > 0 && (
              <select value="" aria-label="Добавить фильм из каталога" onChange={e => addFilm(available.find(c => c.id === e.target.value))} className="select-base !w-auto max-w-full">
                <option value="">Добавить из каталога…</option>
                {available.map(c => <option key={c.id} value={c.id}>{c.title} — {c.director}, {c.year}</option>)}
              </select>
            )}
          </div>
        </section>

        <button type="button" onClick={remove} disabled={busy} className="text-sm text-red-600 inline-flex items-center gap-1.5"><Trash2 size={14} aria-hidden /> Удалить фестиваль</button>
      </div>

      <div className="sticky bottom-0 mt-6 -mx-4 px-4 py-3 bg-[var(--bg)] border-t border-[var(--border)] flex items-center justify-between gap-3 z-10">
        <span className="text-sm text-[var(--muted)]" role="status">{dirty ? 'Есть несохранённые правки' : 'Все правки сохранены'}</span>
        <button type="button" onClick={save} disabled={busy || !dirty} className="btn-primary"><Save size={15} aria-hidden /> {busy ? 'Сохраняем…' : 'Сохранить'}</button>
      </div>
    </div>
  )
}
