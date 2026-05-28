'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Film, Calendar, ExternalLink, RefreshCw } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const MOCK_APPS = [
  { id: '1', festival: 'Евразия IFF 2025', type: 'DIRECTOR', status: 'REVIEWING', filmTitle: 'Степь зовёт', createdAt: '2025-03-15', festivalSlug: 'eurasia-iff' },
  { id: '2', festival: 'Astana Eco Film 2025', type: 'DIRECTOR', status: 'APPROVED', filmTitle: 'Балхаш', createdAt: '2025-02-20', festivalSlug: 'astana-eco-film' },
  { id: '3', festival: 'Almaty Film Festival 2025', type: 'AUDIENCE', status: 'PENDING', filmTitle: null, createdAt: '2025-04-10', festivalSlug: 'almaty-film-festival' },
  { id: '4', festival: 'Turan Film Festival 2025', type: 'DIRECTOR', status: 'REJECTED', filmTitle: 'Огни Алматы', createdAt: '2025-01-05', festivalSlug: 'turan-film-festival' },
]

const STATUS_MAP: Record<string, { label: string; cls: string; desc: string }> = {
  PENDING:   { label: 'На рассмотрении', cls: 'status-pending',  desc: 'Ваша заявка получена и ожидает проверки' },
  REVIEWING: { label: 'Проверяется',     cls: 'status-review',   desc: 'Жюри рассматривает вашу заявку' },
  APPROVED:  { label: 'Одобрена',        cls: 'status-approved', desc: 'Поздравляем! Заявка принята' },
  REJECTED:  { label: 'Отклонена',       cls: 'status-rejected', desc: 'Заявка не прошла отбор в этом году' },
}

const TYPE_MAP: Record<string, string> = {
  DIRECTOR: '🎬 Режиссёр', TEAM: '👥 Команда', AUDIENCE: '🎟 Зритель',
  ONLINE: '📡 Онлайн', PRESS: '✍️ Пресса', SPONSOR: '🤝 Спонсор', CREATOR: '🌟 Автор',
}

export default function MyApplicationsPage() {
  const { t } = useLang()
  const [apps, setApps] = useState(MOCK_APPS)
  const [loading, setLoading] = useState(false)

  const refresh = () => {
    setLoading(true)
    setTimeout(() => { setLoading(false); toast.success('Статусы обновлены') }, 800)
  }

  const withdraw = (id: string) => {
    if (!confirm('Отозвать заявку?')) return
    setApps(prev => prev.filter(a => a.id !== id))
    toast('Заявка отозвана')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center justify-between mb-8 animate-fadeInUp">
        <div>
          <h1 className="section-title mb-1">{t('myApplicationsTitle')}</h1>
          <p className="text-[var(--muted)] text-sm">{t('myApplicationsDesc')}</p>
        </div>
        <button onClick={refresh} disabled={loading}
          className="btn-outline flex items-center gap-2 text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Обновить
        </button>
      </div>

      {apps.length === 0 ? (
        <div className="text-center py-16 animate-fadeIn">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="font-display text-lg font-bold mb-2">Заявок пока нет</h2>
          <p className="text-[var(--muted)] text-sm mb-4">Подайте заявку на участие в фестивале</p>
          <Link href="/apply" className="btn-primary">Подать заявку</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app, i) => {
            const st = STATUS_MAP[app.status]
            return (
              <div key={app.id} className={`card p-5 animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={st.cls}>{st.label}</span>
                      <span className="text-xs text-[var(--muted)]">{TYPE_MAP[app.type]}</span>
                    </div>
                    <h3 className="font-display font-bold mb-1">{app.festival}</h3>
                    {app.filmTitle && (
                      <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                        <Film size={12}/> {app.filmTitle}
                      </p>
                    )}
                    <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-1">
                      <Calendar size={11}/> Подано: {app.createdAt}
                    </p>
                    <p className="text-xs mt-2 text-[var(--muted)] italic">{st.desc}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Link href={`/festivals/${app.festivalSlug}`}
                      className="btn-outline text-xs py-1.5 px-3">
                      <ExternalLink size={12}/> Фестиваль
                    </Link>
                    {app.status === 'PENDING' && (
                      <button onClick={() => withdraw(app.id)}
                        className="text-xs text-red-500 hover:underline transition-colors">
                        Отозвать
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-8 p-4 bg-brand-50 rounded-2xl border border-brand-100 animate-fadeInUp">
        <p className="text-sm text-brand-700">💡 Хотите подать новую заявку?</p>
        <Link href="/apply" className="btn-primary mt-3 text-sm">Подать заявку на фестиваль</Link>
      </div>
    </div>
  )
}
