'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, X, Calendar, MapPin, Film, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

const CITIES_KZ = ['Алматы', 'Астана', 'Шымкент', 'Атырау', 'Актау', 'Актобе', 'Павлодар', 'Семей', 'Усть-Каменогорск','Караганда']
const GENRES_LIST = ['Авторское', 'Документальное', 'Анимация', 'Короткометражное', 'Экология', 'Молодёжное', 'Исторический', 'Игровое', 'Эксперименталное']
const TYPES = [
  { value: 'NATIONAL',       label: 'Национальный' },
  { value: 'INTERNATIONAL',  label: 'Международный' },
  { value: 'YOUTH',          label: 'Молодёжный' },
  { value: 'ECOLOGICAL',     label: 'Экологический' },
  { value: 'URBAN',          label: 'Городской' },
  { value: 'ONLINE',         label: 'Онлайн' },
]
const CITY_COORDS: Record<string, [number, number]> = {
  'Алматы': [43.238, 76.945],
  'Астана': [51.18, 71.45],
  'Шымкент': [42.317, 69.590],
  'Атырау': [47.112, 51.921],
  'Актау': [43.65, 51.17],
  'Актобе': [50.28, 57.21],
  'Павлодар': [52.29, 76.97],
  'Семей': [50.41, 80.26],
  'Усть-Каменогорск': [49.97, 82.62],
   'Караганда':          [49.80,  73.10],
}

export default function CreateFestivalPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [form, setForm] = useState({
    name: '',
    nameKz: '',
    description: '',
    city: 'Алматы',
    startDate: '',
    endDate: '',
    deadline: '',
    type: 'NATIONAL',
    website: '',
    isOnline: false,
  })
  const [genres, setGenres] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const role = (session?.user as any)?.role
  const canCreate = role === 'ADMIN' || role === 'ORGANIZER'

  if (status === 'loading') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full mx-auto" />
      </div>
    )
  }

  if (!session || !canCreate) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="font-display text-2xl font-bold mb-2">Нет доступа</h1>
        <p className="text-[var(--muted)] mb-6">
          Создавать фестивали могут только администраторы и организаторы.
        </p>
        <Link href="/festivals" className="btn-primary">
          Вернуться к фестивалям
        </Link>
      </div>
    )
  }

  const toggleGenre = (g: string) => {
    setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])
  }

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.description.trim() || !form.startDate || genres.length === 0) {
      toast.error('Заполните название, описание, дату начала и выберите хотя бы один жанр')
      return
    }
    setSubmitting(true)
    try {
      const coords = CITY_COORDS[form.city] || [51.18, 71.45]
      const res = await fetch('/api/festivals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          genre: genres,
          lat: coords[0],
          lng: coords[1],
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Ошибка создания')
        return
      }
      toast.success('Фестиваль создан!')
      router.push(`/festivals/${data.festival.slug}`)
    } catch {
      toast.error('Ошибка соединения')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/festivals" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-dark mb-6">
        <ArrowLeft size={16} /> Все фестивали
      </Link>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold mb-2">Создать фестиваль</h1>
        <p className="text-[var(--muted)]">Заполните информацию о новом кинофестивале</p>
      </div>

      <div className="space-y-6">

        {/* Основное */}
        <div className="card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Film size={18} className="text-brand-500" /> Основная информация
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1">
              Название <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Например: Алматинский кинофестиваль 2026"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Название на казахском
            </label>
            <input
              type="text"
              value={form.nameKz}
              onChange={e => setForm(p => ({ ...p, nameKz: e.target.value }))}
              placeholder="Мысалы: Алматы кинофестивалі 2026"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Описание <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Расскажите о фестивале, его целях и программе..."
              rows={4}
              className="input-base resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Тип фестиваля</label>
            <select
              value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              className="select-base"
            >
              {TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Жанры */}
        <div className="card p-6">
          <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Film size={18} className="text-brand-500" /> Жанры <span className="text-red-500">*</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {GENRES_LIST.map(g => (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  genres.includes(g)
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:border-brand-400'
                }`}
              >
                {genres.includes(g) && <X size={12} className="inline mr-1" />}
                {g}
              </button>
            ))}
          </div>
          {genres.length > 0 && (
            <p className="mt-3 text-xs text-[var(--muted)]">
              Выбрано: {genres.join(', ')}
            </p>
          )}
        </div>

        {/* Место и время */}
        <div className="card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Calendar size={18} className="text-brand-500" /> Место и даты
          </h2>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isOnline"
              checked={form.isOnline}
              onChange={e => setForm(p => ({ ...p, isOnline: e.target.checked }))}
              className="w-4 h-4 accent-brand-500"
            />
            <label htmlFor="isOnline" className="text-sm font-medium cursor-pointer">
              Онлайн-фестиваль
            </label>
          </div>

          {!form.isOnline && (
            <div>
              <label className="block text-sm font-medium mb-1 flex items-center gap-1">
                <MapPin size={14} /> Город <span className="text-red-500">*</span>
              </label>
              <select
                value={form.city}
                onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                className="select-base"
              >
                {CITIES_KZ.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Дата начала <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Дата окончания</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                className="input-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Дедлайн подачи заявок</label>
            <input
              type="date"
              value={form.deadline}
              onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
              className="input-base"
            />
          </div>
        </div>

        {/* Доп. информация */}
        <div className="card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Globe size={18} className="text-brand-500" /> Дополнительно
          </h2>
          <div>
            <label className="block text-sm font-medium mb-1">Сайт фестиваля</label>
            <input
              type="url"
              value={form.website}
              onChange={e => setForm(p => ({ ...p, website: e.target.value }))}
              placeholder="https://festival.kz"
              className="input-base"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/festivals" className="btn-outline flex-1 text-center">
            Отмена
          </Link>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Создание...
              </>
            ) : (
              <>
                <Plus size={16} /> Создать фестиваль
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
