'use client'
// src/app/profile/ProfileClient.tsx
import { useState } from 'react'
import Link from 'next/link'
import { formatDate, formatDateShort } from '@/lib/utils'
import { User, Film, Heart, Ticket, Bell, Star, MapPin, Calendar } from 'lucide-react'

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PENDING:  { label: 'На рассмотрении', cls: 'status-pending' },
  REVIEWING:{ label: 'Проверяется',     cls: 'status-review' },
  APPROVED: { label: 'Одобрена',        cls: 'status-approved' },
  REJECTED: { label: 'Отклонена',       cls: 'status-rejected' },
}

const TYPE_MAP: Record<string, string> = {
  DIRECTOR: '🎬 Режиссёр', TEAM: '👥 Команда', AUDIENCE: '🎟 Зритель',
  ONLINE: '📡 Онлайн', PRESS: '✍️ Пресса', SPONSOR: '🤝 Спонсор', CREATOR: '🌟 Автор',
}

const TICKET_TYPE_MAP: Record<string, { label: string; price: string }> = {
  STANDARD: { label: 'Стандарт', price: '3 000 ₸' },
  VIP:      { label: 'VIP',      price: '15 000 ₸' },
  PRESS:    { label: 'Пресса',   price: 'Бесплатно' },
  ONLINE:   { label: 'Онлайн',   price: '500 ₸' },
  INDUSTRY: { label: 'Индустрия',price: '8 000 ₸' },
}

const TABS = [
  { id: 'overview', label: 'Обзор', icon: User },
  { id: 'applications', label: 'Заявки', icon: Film },
  { id: 'favorites', label: 'Избранное', icon: Heart },
  { id: 'tickets', label: 'Билеты', icon: Ticket },
  { id: 'notifications', label: 'Уведомления', icon: Bell },
]

interface Props {
  user: any; applications: any[]; favorites: any[]
  tickets: any[]; notifications: any[]
}

export function ProfileClient({ user, applications, favorites, tickets, notifications }: Props) {
  const [tab, setTab] = useState('overview')
  const unread = notifications.filter(n => !n.isRead).length

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-display text-2xl font-bold">
          {user?.name?.charAt(0) || 'U'}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold">{user?.name}</h1>
          <p className="text-sm text-[var(--muted)]">{user?.email}</p>
          {user?.city && <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-0.5"><MapPin size={11} />{user.city}</p>}
        </div>
        <div className="ml-auto hidden sm:flex gap-3 text-center">
          {[
            { v: applications.length, l: 'Заявок' },
            { v: favorites.length, l: 'Избранных' },
            { v: tickets.length, l: 'Билетов' },
          ].map(({ v, l }) => (
            <div key={l} className="bg-white border border-[var(--border)] rounded-xl px-4 py-2">
              <div className="font-bold text-lg">{v}</div>
              <div className="text-xs text-[var(--muted)]">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap relative ${
              tab === t.id ? 'bg-white text-dark shadow-sm border border-[var(--border)]' : 'text-[var(--muted)] hover:text-dark'
            }`}
          >
            <t.icon size={13} />
            {t.label}
            {t.id === 'notifications' && unread > 0 && (
              <span className="w-4 h-4 rounded-full bg-brand-500 text-white text-[9px] font-bold flex items-center justify-center">{unread}</span>
            )}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><Film size={16} className="text-brand-500" />Последние заявки</h3>
            {applications.slice(0, 3).length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Заявок пока нет</p>
            ) : applications.slice(0, 3).map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div>
                  <div className="text-sm font-medium">{a.festival?.name}</div>
                  <div className="text-xs text-[var(--muted)]">{TYPE_MAP[a.type]}</div>
                </div>
                <span className={STATUS_MAP[a.status]?.cls || 'badge'}>{STATUS_MAP[a.status]?.label}</span>
              </div>
            ))}
            <button onClick={() => setTab('applications')} className="text-xs text-brand-500 mt-3 hover:underline">Все заявки →</button>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><Heart size={16} className="text-brand-500" />Избранные фестивали</h3>
            {favorites.slice(0, 3).length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Добавьте фестивали в избранное</p>
            ) : favorites.slice(0, 3).map(f => (
              <div key={f.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div>
                  <div className="text-sm font-medium">{f.festival.name}</div>
                  <div className="text-xs text-[var(--muted)]">📍 {f.festival.city}</div>
                </div>
                <Link href={`/festivals/${f.festival.slug}`} className="text-xs text-brand-500 hover:underline">Открыть</Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applications */}
      {tab === 'applications' && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="text-center py-16">
              <Film size={40} className="text-[var(--muted)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--muted)]">Заявок пока нет</p>
              <Link href="/apply" className="btn-primary mt-4 inline-flex">Подать заявку</Link>
            </div>
          ) : applications.map(a => (
            <div key={a.id} className="card p-4 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{a.festival?.name}</span>
                  <span className={STATUS_MAP[a.status]?.cls || 'badge'}>{STATUS_MAP[a.status]?.label}</span>
                </div>
                <div className="text-xs text-[var(--muted)]">{TYPE_MAP[a.type]} · ID: {a.id}</div>
                {a.filmTitle && <div className="text-xs text-[var(--muted)] mt-0.5">🎬 {a.filmTitle}</div>}
                <div className="text-xs text-[var(--muted)] mt-0.5">{formatDate(a.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Favorites */}
      {tab === 'favorites' && (
        <div className="grid sm:grid-cols-2 gap-3">
          {favorites.length === 0 ? (
            <div className="col-span-2 text-center py-16">
              <Heart size={40} className="text-[var(--muted)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--muted)]">Нет избранных фестивалей</p>
              <Link href="/festivals" className="btn-primary mt-4 inline-flex">Смотреть фестивали</Link>
            </div>
          ) : favorites.map(f => (
            <Link key={f.id} href={`/festivals/${f.festival.slug}`} className="card p-4 hover:border-brand-200">
              <div className="font-semibold text-sm mb-1">{f.festival.name}</div>
              <div className="text-xs text-[var(--muted)]">📍 {f.festival.city}</div>
            </Link>
          ))}
        </div>
      )}

      {/* Tickets */}
      {tab === 'tickets' && (
        <div className="space-y-3">
          {tickets.length === 0 ? (
            <div className="text-center py-16">
              <Ticket size={40} className="text-[var(--muted)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--muted)]">Билетов пока нет</p>
              <Link href="/tickets" className="btn-primary mt-4 inline-flex">Купить билет</Link>
            </div>
          ) : tickets.map(t => (
            <div key={t.id} className="card p-4 flex items-center gap-4">
              <div className="flex-1">
                <div className="font-semibold text-sm">{t.festival?.name}</div>
                <div className="text-xs text-[var(--muted)] mt-0.5">
                  {TICKET_TYPE_MAP[t.type]?.label} · {TICKET_TYPE_MAP[t.type]?.price}
                </div>
                <div className="font-mono text-xs text-brand-500 mt-0.5">{t.id}</div>
                {t.festival?.startDate && (
                  <div className="text-xs text-[var(--muted)] flex items-center gap-1 mt-0.5">
                    <Calendar size={10} />{formatDateShort(t.festival.startDate)}
                  </div>
                )}
              </div>
              {t.qrCode && (
                <img src={t.qrCode} alt="QR" className="w-16 h-16 rounded-lg border border-[var(--border)]" />
              )}
              <div className={`badge ${t.isUsed ? 'bg-gray-100 text-gray-500' : 'status-approved'}`}>
                {t.isUsed ? 'Использован' : 'Активен'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="space-y-2">
          {notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={40} className="text-[var(--muted)] mx-auto mb-3 opacity-30" />
              <p className="text-[var(--muted)]">Уведомлений нет</p>
            </div>
          ) : notifications.map(n => (
            <div key={n.id} className={`card p-4 ${!n.isRead ? 'border-brand-200 bg-brand-50/30' : ''}`}>
              <div className="flex items-start gap-3">
                <Bell size={15} className={n.isRead ? 'text-[var(--muted)]' : 'text-brand-500'} />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{n.title}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">{n.message}</div>
                  <div className="text-xs text-[var(--muted)] mt-1">{formatDate(n.createdAt)}</div>
                </div>
                {!n.isRead && <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-1" />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
