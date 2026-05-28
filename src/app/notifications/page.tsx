'use client'
import { useState } from 'react'
import { Bell, Calendar, Film, Star, CheckCheck, Trash2 } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import Link from 'next/link'
import toast from 'react-hot-toast'

const INITIAL_NOTIFS = [
  { id: '1', type: 'DEADLINE', title: 'Дедлайн через 2 недели', message: 'Astana Eco Film — срок подачи заявок 1 апреля. Успейте подать заявку!', link: '/apply', isRead: false, time: '2 ч назад' },
  { id: '2', type: 'APPLICATION_UPDATE', title: 'Заявка одобрена — Astana Eco Film', message: 'Ваша заявка на фильм «Балхаш» прошла отбор. Поздравляем!', link: '/my-applications', isRead: false, time: '1 день назад' },
  { id: '3', type: 'NEW_FESTIVAL', title: 'Новый фестиваль на платформе', message: 'Almaty Short Film Festival 2025 открыл регистрацию. Дедлайн — 30 августа.', link: '/festivals', isRead: false, time: '3 дня назад' },
  { id: '4', type: 'SYSTEM', title: 'Добро пожаловать на KazFilmFest!', message: 'Ваш профиль успешно создан. Заполните информацию о себе и начните подавать заявки.', link: '/profile', isRead: true, time: '1 неделю назад' },
  { id: '5', type: 'DEADLINE', title: 'Дедлайн Евразия IFF — завтра', message: 'Последний день подачи заявок на Евразия IFF 2025. Не пропустите!', link: '/apply', isRead: true, time: '2 недели назад' },
]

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
  const { t } = useLang()
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS)

  const markAllRead = () => {
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })))
    toast.success(t('markAllRead'))
  }

  const markRead = (id: string) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  const remove = (id: string) => { setNotifs(prev => prev.filter(n => n.id !== id)); toast('Уведомление удалено') }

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
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-outline text-sm flex items-center gap-2">
            <CheckCheck size={14}/>{t('markAllRead')}
          </button>
        )}
      </div>

      {notifs.length === 0 ? (
        <div className="text-center py-16 animate-fadeIn">
          <Bell size={40} className="mx-auto text-[var(--muted)] mb-3" />
          <p className="text-[var(--muted)]">{t('noNotifications')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifs.map((n, i) => {
            const Icon = TYPE_ICONS[n.type] || Bell
            return (
              <div key={n.id}
                className={`card p-4 transition-all animate-fadeInUp stagger-${Math.min(i+1,6)} ${!n.isRead ? 'border-brand-200 bg-brand-50/20' : ''}`}>
                <div className="flex gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TYPE_COLORS[n.type]}`}>
                    <Icon size={16}/>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`text-sm font-semibold ${!n.isRead ? 'text-dark' : 'text-[var(--muted)]'}`}>{n.title}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {!n.isRead && <div className="w-2 h-2 rounded-full bg-brand-500"/>}
                        <button onClick={() => remove(n.id)} className="text-[var(--muted)] hover:text-red-500 transition-colors p-1">
                          <Trash2 size={12}/>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-0.5 leading-relaxed">{n.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-[var(--muted)]">{n.time}</span>
                      {n.link && (
                        <Link href={n.link} onClick={() => markRead(n.id)}
                          className="text-xs text-brand-500 hover:underline">Перейти →</Link>
                      )}
                      {!n.isRead && (
                        <button onClick={() => markRead(n.id)} className="text-xs text-[var(--muted)] hover:text-dark">
                          Прочитано
                        </button>
                      )}
                    </div>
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
