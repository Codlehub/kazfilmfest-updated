'use client'
import { FileUploader, UploadedFile } from '@/components/ui/FileUploader'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Sparkles, Send, CheckCircle } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { acceptsApplications } from '@/lib/utils'

export default function ApplyPage() {
  const { data: session } = useSession()
  const { t, lang } = useLang()
  const [tab, setTab] = useState('director')
  const [submitting, setSubmitting] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [festivals, setFestivals] = useState<{ id: string; name: string; slug: string; deadline?: string | null }[]>([])
  const [closedName, setClosedName] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [form, setForm] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    festivalId: '',
    filmTitle: '',
    filmGenre: '',
    filmDuration: '',
    filmLink: '',
    message: '',
    publication: '',
    country: '',
    timezone: 'UTC+5 (Астана)',
  })

  useEffect(() => {
    fetch('/api/festivals')
      .then(r => r.json())
      .then(data => {
        // Только фестивали, которые ещё не прошли и у которых не наступил дедлайн
        const all: any[] = data.festivals || []
        const open = all.filter(acceptsApplications)
        setFestivals(open)
        // Кнопка на странице фестиваля ведёт сюда с ?festival=<slug>
        const slug = new URLSearchParams(window.location.search).get('festival')
        const chosen = open.find((f: any) => f.slug === slug)
        if (chosen) setForm(f => ({ ...f, festivalId: chosen.id }))
        else setClosedName(all.find(f => f.slug === slug)?.name ?? null)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  const TABS = [
    { id: 'director', label: t('tabDirector') },
    { id: 'team',     label: t('tabTeam') },
    { id: 'audience', label: t('tabAudience') },
    { id: 'online',   label: t('tabOnline') },
    { id: 'press',    label: t('tabPress') },
  ]

  const deadline = festivals.find(f => f.id === form.festivalId)?.deadline
  const deadlineText = deadline && new Date(deadline).toLocaleDateString(
    lang === 'en' ? 'en-GB' : 'ru-RU',
    // Дедлайн — это день, а не момент: в других часовых поясах дата не должна сдвигаться.
    // В Chrome нет казахских названий месяцев, поэтому по-казахски дата цифрами
    { day: 'numeric', month: lang === 'kz' ? '2-digit' : 'long', year: 'numeric', timeZone: 'UTC' },
  )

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
            content: `Составь питч-лист для подачи фильма на кинофестиваль. 
Фильм: "${form.filmTitle}", жанр: ${form.filmGenre}, длительность: ${form.filmDuration || 'не указана'} мин.
Напиши профессиональный питч на ${lang === 'kz' ? 'казахском' : lang === 'en' ? 'английском' : 'русском'} языке.`
          }],
          mode: 'pitch',
        }),
      })
      const data = await res.json()
      setForm(f => ({ ...f, message: data.message || '' }))
    } catch {
      toast.error('Ошибка генерации. Попробуйте снова.')
    } finally {
      setAiLoading(false)
    }
  }

  const submit = async () => {
    if (!form.name || !form.email) { toast.error('Заполните имя и email'); return }
    if (!form.festivalId) { toast.error(t('ticketErrFestival')); return }
    if (!accepted) { toast.error(t('consentRequired')); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          type: tab.toUpperCase(),
          fileUrls: uploadedFiles.map(f => f.url),
          acceptPrivacy: accepted,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setSubmitted(data.id)
        toast.success(t('successTitle'))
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
        <h1 className="font-display text-2xl font-bold mb-2">{t('successTitle')}</h1>
        <p className="text-[var(--muted)] mb-2">{t('successIdLabel')}</p>
        <div className="font-mono text-lg font-bold text-brand-700 bg-brand-50 rounded-xl px-4 py-2 inline-block mb-6">
          {submitted}
        </div>
        <p className="text-sm text-[var(--muted)] mb-6">{t('successHint')}</p>
        <div className="flex gap-3 justify-center">
          <Link href="/profile/applications" className="btn-primary">{t('myApplications')}</Link>
          <button onClick={() => setSubmitted(null)} className="btn-outline">{t('submitAnother')}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">{t('applyTitle')}</h1>
      <p className="text-[var(--muted)] mb-6">{t('applyDesc')}</p>

      <div className="flex gap-1 bg-[var(--surface)] rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(tb => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`flex-1 min-w-max px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              tab === tb.id ? 'bg-white text-dark shadow-sm border border-[var(--border)]' : 'text-[var(--muted)] hover:text-dark'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      <div className="card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldName')} *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className="input-base" placeholder={t('fieldName')} />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldEmail')} *</label>
            <input value={form.email} onChange={e => set('email', e.target.value)} type="email" className="input-base" placeholder="email@example.com" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldFestival')}</label>
          <select value={form.festivalId} onChange={e => set('festivalId', e.target.value)} className="select-base" aria-label={t('fieldFestival')}>
            <option value="">{t('chooseFestival')}</option>
            {festivals.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          {closedName && !form.festivalId && (
            <p className="text-sm text-amber-700 mt-2">{t('applyClosed').replace('{name}', closedName)}</p>
          )}
          {deadlineText && (
            <p className="text-xs text-[var(--muted)] mt-2">{t('applyDeadline').replace('{date}', deadlineText)}</p>
          )}
          {loaded && festivals.length === 0 && (
            <p className="text-sm text-[var(--muted)] mt-2">{t('applyNoUpcoming')}</p>
          )}
        </div>

        {(tab === 'director' || tab === 'team') && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldFilmTitle')}</label>
                <input value={form.filmTitle} onChange={e => set('filmTitle', e.target.value)} className="input-base" placeholder={t('fieldFilmTitle')} />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldGenre')}</label>
                <select value={form.filmGenre} onChange={e => set('filmGenre', e.target.value)} className="select-base" aria-label={t('fieldGenre')}>
                  <option value="">{t('chooseGenre')}</option>
                  <option>Драма</option><option>Документальное</option><option>Короткометражное</option>
                  <option>Анимация</option><option>Экологическое</option><option>Исторический</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldDuration')}</label>
                <input value={form.filmDuration} onChange={e => set('filmDuration', e.target.value)} type="number" className="input-base" placeholder="90" />
              </div>
              <div>
                <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldLink')}</label>
                <input value={form.filmLink} onChange={e => set('filmLink', e.target.value)} type="url" className="input-base" placeholder="https://..." />
              </div>
            </div>

            <div className="bg-gradient-to-br from-brand-50 to-surface dark:from-[#2A1209] dark:to-[#1A1A1A] border border-brand-200 dark:border-[#3D2218] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-brand-500" />
                <span className="text-sm font-semibold text-brand-700">{t('aiTitle')}</span>
              </div>
              <p className="text-xs text-[var(--muted)] mb-3">{t('aiDesc')}</p>
              <button onClick={generatePitch} disabled={aiLoading} className="btn-primary text-xs py-2">
                {aiLoading ? t('aiLoading') : t('aiBtn')}
              </button>
            </div>
          </>
        )}

        {tab === 'press' && (
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldPublication')}</label>
            <input value={form.publication} onChange={e => set('publication', e.target.value)} className="input-base" placeholder="Кино-Казахстан, личный блог" />
          </div>
        )}

        {tab === 'online' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldCountry')}</label>
              <input value={form.country} onChange={e => set('country', e.target.value)} className="input-base" placeholder="Казахстан" />
            </div>
            <div>
              <label className="block text-xs text-[var(--muted)] font-medium mb-1">{t('fieldTimezone')}</label>
              <select value={form.timezone} onChange={e => set('timezone', e.target.value)} className="select-base" aria-label={t('fieldTimezone')}>
                <option>UTC+5 (Астана)</option><option>UTC+6 (Алматы)</option>
                <option>UTC+3 (Москва)</option><option>UTC+0 (Лондон)</option>
              </select>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs text-[var(--muted)] font-medium mb-1">
            {tab === 'director' ? t('fieldMessage') : t('fieldMessageGeneric')}
          </label>
          <textarea
            value={form.message}
            onChange={e => set('message', e.target.value)}
            className="input-base h-28 resize-y"
            placeholder={tab === 'director' ? t('pitchPlaceholder') : t('messagePlaceholder')}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">{t('mediaLabel')}</label>
          <FileUploader label="" onFilesChange={setUploadedFiles} />
          {uploadedFiles.length > 0 && (
            <p className="text-xs text-emerald-600">✓ {uploadedFiles.length} {t('filesUploaded')}</p>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-[var(--muted)] leading-relaxed">
          <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="mt-0.5 shrink-0" />
          <span>
            {t('consentApplyBefore')}<Link href="/privacy" target="_blank" className="text-brand-600 underline">{t('consentPrivacyLink')}</Link>{t('consentApplyAfter')}
          </span>
        </label>

        <button onClick={submit} disabled={submitting} className="btn-primary w-full justify-center text-base py-3">
          <Send size={16} />
          {submitting ? t('submitting') : t('submitBtn')}
        </button>

        {!session && (
          <p className="text-xs text-center text-[var(--muted)]">
            <Link href="/auth/login" className="text-brand-600 underline">{t('login')}</Link>
            {' '}{t('loginHint')}
          </p>
        )}
      </div>
    </div>
  )
}
