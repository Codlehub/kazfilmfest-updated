'use client'
import { useState, useEffect } from 'react'
import { Bell, Calendar, Film, Star, CheckCheck, Trash2, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useLang } from '@/lib/i18n'

const TYPE_ICONS: Record<string, any> = {
  DEADLINE: Calendar,
  APPLICATION_UPDATE: Film,
  NEW_FESTIVAL: Star,
  SYSTEM: Bell,
}

const TYPE_COLORS: Record<string, string> = {
  DEADLINE: 'bg-amber-100 text-amber-600',
  APPLICATION_UPDATE: 'bg-emerald-100 text-emerald-600',
  NEW_FESTIVAL: 'bg-blue-100 text-blue-600',
  SYSTEM: 'bg-gray-100 text-gray-600',
}

export default function NotificationsPage() {
  const { t, lang } = useLang()
  const [notifs, setNotifs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1) return t('notifJustNow')
    if (m < 60) return `${m} ${t('notifMinAgo')}`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h} ${t('notifHourAgo')}`
    const d = Math.floor(h / 24)
    if (d < 7) return `${d} ${t('notifDayAgo')}`
    return new Date(dateStr).toLocaleDateString(lang === 'en' ? 'en' : lang === 'kz' ? 'kk' : 'ru')
  }

  const fetchNotifs = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      setNotifs(Array.isArray(data) ? data : [])
    } catch {
      toast.error(t('notifLoadError'))
    }
    setLoading(false)
  }

  useEffect(() => { fetchNotifs() }, [])

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    })
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })))
    toast.success(t('notifAllRead'))
  }

  const markRead = async (id: string) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  const remove = async (id: string) => {
    await fetch('/api/notifications', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setNotifs(prev => prev.filter(n => n.id !== id))
    toast(t('notifDeleted'))
  }

  const clearAll = async () => {
    if (!confirm(t('notifClearConfirm'))) return
    await fetch('/api/notifications', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deleteAll: true }),
    })
    setNotifs([])
    toast(t('notifAllDeleted'))
  }

  const unread = notifs.filter(n => !n.isRead).length

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center justify-between mb-8 animate-fadeInUp">
        <div>
          <h1 className="section-title mb-1 flex items-center gap-2">
            {t('notificationsTitle')}
            {unread > 0 && <span className="badge bg-red-500 text-white">{unread}</span>}
          </h1>
          <p className="text-[var(--muted)] text-sm">{t('notificationsDesc')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchNotifs} disabled={loading} className="btn-ghost p-2 rounded-lg">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''}/>
          </button>
          {unread > 0 && (
            <button onClick={markAllRead} className="btn-outline text-sm flex items-center gap-1.5">
              <CheckCheck size={14}/> {t('markAllRead')}
            </button>
          )}
          {notifs.length > 0 && (
            <button onClick={clearAll} className="btn-outline text-sm flex items-center gap-1.5 text-red-500 border-red-200 hover:bg-red-50">
              <Trash2 size={14}/> {t('notifClear')}
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-4 animate-pulse flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0"/>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-40"/>
                <div className="h-3 bg-gray-100 rounded w-full"/>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && notifs.length === 0 && (
        <div className="text-center py-16 animate-fadeIn">
          <Bell size={48} className="mx-auto mb-4 opacity-20"/>
          <p className="text-[var(--muted)]">{t('noNotifications')}</p>
        </div>
      )}

      {!loading && notifs.length > 0 && (
        <div className="space-y-3">
          {notifs.map((n, i) => {
            const Icon = TYPE_ICONS[n.type] || Bell
            const colorCls = TYPE_COLORS[n.type] || 'bg-gray-100 text-gray-600'
            return (
              <div
                key={n.id}
                className={`card p-4 flex gap-3 transition-all animate-fadeInUp stagger-${Math.min(i + 1, 6)} ${!n.isRead ? 'border-l-4 border-l-brand-400' : 'opacity-75'}`}
                onClick={() => !n.isRead && markRead(n.id)}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorCls}`}>
                  <Icon size={16}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm leading-snug ${!n.isRead ? 'font-semibold' : ''}`}>{n.title}</p>
                    <div className="flex items-center gap-1 shrink-0">
                      {!n.isRead && <div className="w-2 h-2 rounded-full bg-red-500"/>}
                      <button
                        onClick={e => { e.stopPropagation(); remove(n.id) }}
                        className="p-1 text-[var(--muted)] hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={13}/>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{n.message}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-[var(--muted)]">{timeAgo(n.createdAt)}</span>
                    {n.link && (
                      <Link
                        href={n.link}
                        className="text-xs text-brand-600 hover:underline"
                        onClick={e => e.stopPropagation()}
                      >
                        {t('notifGoTo')} →
                      </Link>
                    )}
                    {!n.isRead && (
                      <button
                        onClick={e => { e.stopPropagation(); markRead(n.id) }}
                        className="text-xs text-[var(--muted)] hover:text-brand-600 transition-colors"
                      >
                        {t('notifMarkRead')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
