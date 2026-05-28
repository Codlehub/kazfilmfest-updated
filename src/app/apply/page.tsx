'use client'
import { FileUploader, UploadedFile } from '@/components/ui/FileUploader'
// src/app/apply/page.tsx
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Sparkles, Send, CheckCircle } from 'lucide-react'

const TABS = [
  { id: 'director', label: '🎬 Режиссёр' },
  { id: 'team', label: '👥 Команда' },
  { id: 'audience', label: '🎟 Зритель' },
  { id: 'online', label: '📡 Онлайн' },
  { id: 'press', label: '✍️ Пресса' },
]

export default function ApplyPage() {
  const { data: session } = useSession()
  const [tab, setTab] = useState('director')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiPitch, setAiPitch] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [form, setForm] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    festival: '',
    filmTitle: '',
    filmGenre: '',
    filmDuration: '',
    filmLink: '',
    message: '',
    publication: '',
    country: '',
    timezone: 'UTC+5 (Астана)',
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const generatePitch = async () => {
    if (!form.filmTitle || !form.filmGenre) {
      toast.error('Введите название и жанр фильма')
      return
    }
    setAiLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{
            role: 'user',
            content: `Составь питч-лист (заявочное письмо) для подачи фильма на кинофестиваль. 
Фильм: "${form.filmTitle}", жанр: ${form.filmGenre}, длительность: ${form.filmDuration || 'не указана'} мин.
Напиши профессиональный питч на русском языке в 3-4 абзаца: 
1) Краткое описание фильма
2) Художественная концепция / почему это важно
3) Целевая аудитория
4) Почему этот фильм подходит для казахстанских кинофестивалей`
          }],
          systemContext: 'Ты помощник по написанию заявок на кинофестивали Казахстана.'
        }),
      })
      const data = await res.json()
      setAiPitch(data.message || '')
      setForm(f => ({ ...f, message: data.message || '' }))
    } catch {
      toast.error('Ошибка генерации. Попробуйте снова.')
    } finally {
      setAiLoading(false)
    }
  }

  const submit = async () => {
    if (!form.name || !form.email) { toast.error('Заполните имя и email'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          type: tab.toUpperCase(),
          fileUrls: uploadedFiles.map(f => f.url),  // ← URLs из Supabase Storage
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setSubmitted(data.id)
        toast.success('Заявка подана!')
      } else {
        toast.error(data.error || 'Ошибка при отправке')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <CheckCircle size={56} className="text-emerald-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-2">Заявка подана!</h1>
        <p className="text-[var(--muted)] mb-2">Ваш ID заявки:</p>
        <div className="font-mono text-lg font-bold text-brand-500 bg-brand-50 rounded-xl px-4 py-2 inline-block mb-6">{submitted}</div>
        <p className="text-sm text-[var(--muted)] mb-6">Следите за статусом в личном кабинете. Ответ придёт на email.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/profile/applications" className="btn-primary">Мои заявки</Link>
          <button onClick={() => setSubmitted(null)} className="btn-outline">Подать ещё</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Подать заявку</h1>
      <p className="text-[var(--muted)] mb-6">Выберите тип участия и заполните форму</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 min-w-max px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              tab === t.id ? 'bg-white text-dark shadow-sm border border-[var(--border)]' : 'text-[var(--muted)] hover:text-dark'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card p-6 space-y-4">
        {/* Common fields */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Имя *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className="input-base" placeholder="Ваше имя" />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Email *</label>
            <input value={form.email} onChange={e => set('email', e.target.value)} type="email" className="input-base" placeholder="email@example.com" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[var(--muted)] font-medium mb-1">Фестиваль</label>
          <select value={form.festival} onChange={e => set('festival', e.target.value)} className="select-base">
            <option value="">Выберите фестиваль</option>
            <option>Евразия IFF</option>
            <option>Almaty Film Festival</option>
            <option>Astana IFF</option>
            <option>Astana Eco Film</option>
            <option>Turan Film Festival</option>
          </select>
        </div>

        {/* Film fields for director/team */}
        {(tab === 'director' || tab === 'team') && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">Название фильма</label>
                <input value={form.filmTitle} onChange={e => set('filmTitle', e.target.value)} className="input-base" placeholder="Название" />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">Жанр</label>
                <select value={form.filmGenre} onChange={e => set('filmGenre', e.target.value)} className="select-base">
                  <option value="">Выберите жанр</option>
                  <option>Драма</option><option>Документальное</option><option>Короткометражное</option>
                  <option>Анимация</option><option>Экологическое</option><option>Исторический</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">Длительность (мин)</label>
                <input value={form.filmDuration} onChange={e => set('filmDuration', e.target.value)} type="number" className="input-base" placeholder="90" />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">Ссылка на трейлер/фильм</label>
                <input value={form.filmLink} onChange={e => set('filmLink', e.target.value)} type="url" className="input-base" placeholder="https://..." />
              </div>
            </div>

            {/* AI Pitch Generator */}
            <div className="bg-gradient-to-br from-brand-50 to-surface border border-brand-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-brand-500" />
                <span className="text-sm font-semibold text-brand-700">AI-генерация питч-листа</span>
              </div>
              <p className="text-xs text-[var(--muted)] mb-3">Заполните название и жанр фильма, AI составит профессиональную заявку</p>
              <button
                onClick={generatePitch}
                disabled={aiLoading}
                className="btn-primary text-xs py-2"
              >
                {aiLoading ? '⏳ Генерирую...' : '✨ Сгенерировать питч'}
              </button>
            </div>
          </>
        )}

        {/* Press fields */}
        {tab === 'press' && (
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Издание / платформа</label>
            <input value={form.publication} onChange={e => set('publication', e.target.value)} className="input-base" placeholder="Кино-Казахстан, личный блог" />
          </div>
        )}

        {/* Online fields */}
        {tab === 'online' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">Страна</label>
              <input value={form.country} onChange={e => set('country', e.target.value)} className="input-base" placeholder="Казахстан" />
            </div>
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">Часовой пояс</label>
              <select value={form.timezone} onChange={e => set('timezone', e.target.value)} className="select-base">
                <option>UTC+5 (Астана)</option><option>UTC+6 (Алматы)</option>
                <option>UTC+3 (Москва)</option><option>UTC+0 (Лондон)</option>
              </select>
            </div>
          </div>
        )}

        {/* Message */}
        <div>
          <label className="block text-xs text-[var(--muted)] font-medium mb-1">
            {tab === 'director' ? 'Питч / сопроводительное письмо' : 'Сообщение'}
          </label>
          <textarea
            value={form.message}
            onChange={e => set('message', e.target.value)}
            className="input-base h-28 resize-y"
            placeholder={tab === 'director' ? 'Расскажите о вашем фильме...' : 'Дополнительная информация...'}
          />
        </div>

        {/* Медиафайлы */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Медиафайлы (постер, трейлер, пресс-кит)</label>
          <FileUploader label="" onFilesChange={setUploadedFiles} />
          {uploadedFiles.length > 0 && (
            <p className="text-xs text-emerald-600">✓ {uploadedFiles.length} файл(ов) загружено в облако</p>
          )}
        </div>

        <button onClick={submit} disabled={submitting} className="btn-primary w-full justify-center text-base py-3">
          <Send size={16} />
          {submitting ? 'Отправляем...' : 'Отправить заявку'}
        </button>

        {!session && (
          <p className="text-xs text-center text-[var(--muted)]">
            <Link href="/auth/login" className="text-brand-500 hover:underline">Войдите</Link>, чтобы отслеживать статус заявки в личном кабинете
          </p>
        )}
      </div>
    </div>
  )
}
