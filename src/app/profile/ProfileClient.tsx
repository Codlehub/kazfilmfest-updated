'use client'
// src/app/profile/ProfileClient.tsx
import { useState, useRef } from 'react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { User, Film, Heart, Ticket, Bell, Star, MapPin, Calendar, Edit2, Save, X, Camera } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PENDING:  { label: 'На рассмотрении', cls: 'status-pending' },
  REVIEWING:{ label: 'Проверяется',     cls: 'status-review' },
  APPROVED: { label: 'Одобрена',        cls: 'status-approved' },
  REJECTED: { label: 'Отклонена',       cls: 'status-rejected' },
}
const TYPE_MAP: Record<string, string> = {
  DIRECTOR:'🎬 Режиссёр',TEAM:'👥 Команда',AUDIENCE:'🎟 Зритель',
  ONLINE:'📡 Онлайн',PRESS:'✍️ Пресса',SPONSOR:'🤝 Спонсор',CREATOR:'🌟 Автор',
}
const TICKET_TYPE_MAP: Record<string, { label: string; price: string }> = {
  STANDARD:{label:'Стандарт',price:'3 000 ₸'},VIP:{label:'VIP',price:'15 000 ₸'},
  PRESS:{label:'Пресса',price:'Бесплатно'},ONLINE:{label:'Онлайн',price:'500 ₸'},INDUSTRY:{label:'Индустрия',price:'8 000 ₸'},
}
const TABS = [
  {id:'overview',label:'Обзор',icon:User},
  {id:'applications',label:'Заявки',icon:Film},
  {id:'favorites',label:'Избранное',icon:Heart},
  {id:'tickets',label:'Билеты',icon:Ticket},
  {id:'notifications',label:'Уведомления',icon:Bell},
]

interface Props {
  user: any; applications: any[]; favorites: any[]; tickets: any[]; notifications: any[]
}

export function ProfileClient({ user, applications, favorites, tickets, notifications }: Props) {
  const { t } = useLang()
  const [tab, setTab] = useState('overview')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false) // ← состояние загрузки сохранения
  const [form, setForm] = useState({ name: user?.name||'', city: user?.city||'', bio: user?.bio||'' })
  const [savedForm, setSavedForm] = useState(form)
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatar || '')
  const [avatarLoading, setAvatarLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const unread = notifications.filter(n => !n.isRead).length

  // ✅ Теперь реально сохраняет в БД
  const saveProfile = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка сохранения')

      setSavedForm(form)
      setEditing(false)
      toast.success('Профиль обновлён!')
    } catch (err: any) {
      toast.error(err.message || 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => { setForm(savedForm); setEditing(false) }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Только изображения')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Максимум 2MB')
      return
    }

    setAvatarLoading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)

      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка загрузки')

      setAvatarUrl(data.avatarUrl)
      toast.success('Фото обновлено!')
    } catch (err: any) {
      toast.error(err.message || 'Ошибка загрузки фото')
    } finally {
      setAvatarLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 page-enter">
      {/* Header */}
      <div className="card p-6 mb-6 animate-fadeInUp">
        <div className="flex items-start gap-4">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <div className="w-[72px] h-[72px] rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-display text-2xl font-bold overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover"/>
              ) : (
                form.name?.charAt(0) || 'U'
              )}
            </div>
            <button
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface)] transition-colors disabled:opacity-50"
              onClick={handleAvatarClick}
              disabled={avatarLoading}
              title="Загрузить фото"
            >
              {avatarLoading
                ? <span className="w-3 h-3 border border-brand-500 border-t-transparent rounded-full animate-spin"/>
                : <Camera size={12} className="text-[var(--muted)]"/>
              }
            </button>
          </div>

          <div className="flex-1">
            {!editing ? (
              <>
                <h1 className="font-display text-2xl font-bold">{form.name}</h1>
                <p className="text-sm text-[var(--muted)]">{user?.email}</p>
                {form.city && <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-0.5"><MapPin size={11}/>{form.city}</p>}
                {form.bio && <p className="text-sm text-[var(--muted)] mt-2 max-w-md">{form.bio}</p>}
                {user?.role === 'ADMIN' && (
                  <Link href="/admin" className="badge bg-dark text-white mt-2 inline-flex">👑 Администратор</Link>
                )}
              </>
            ) : (
              <div className="space-y-2 max-w-sm">
                <input value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))}
                  placeholder="Имя" className="input-base text-sm"/>
                <input value={form.city} onChange={e => setForm(p=>({...p,city:e.target.value}))}
                  placeholder="Город" className="input-base text-sm"/>
                <textarea value={form.bio} onChange={e => setForm(p=>({...p,bio:e.target.value}))}
                  placeholder="О себе..." rows={2} className="input-base text-sm resize-none"/>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            {!editing
              ? <button onClick={() => setEditing(true)} className="btn-outline text-sm flex items-center gap-1.5"><Edit2 size={13}/>{t('editProfile')}</button>
              : <>
                  <button onClick={saveProfile} disabled={saving} className="btn-primary text-sm flex items-center gap-1.5 disabled:opacity-60">
                    {saving
                      ? <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"/>
                      : <Save size={13}/>
                    }
                    {saving ? 'Сохранение...' : t('saveChanges')}
                  </button>
                  <button onClick={cancelEdit} disabled={saving} className="btn-ghost text-sm"><X size={13}/></button>
                </>
            }
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-[var(--border)]">
          {[{v:applications.length,l:'Заявок'},{v:favorites.length,l:'Избранных'},{v:tickets.length,l:'Билетов'}].map(({v,l}) => (
            <div key={l} className="text-center">
              <p className="font-display text-xl font-bold">{v}</p>
              <p className="text-xs text-[var(--muted)]">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white border border-[var(--border)] rounded-xl p-1 mb-6 overflow-x-auto animate-fadeInUp stagger-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`tab-item flex items-center gap-1.5 whitespace-nowrap text-sm ${tab === id ? 'active' : ''}`}>
            <Icon size={14}/>
            {label}
            {id === 'notifications' && unread > 0 && (
              <span className="badge bg-red-500 text-white text-xs">{unread}</span>
            )}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-4 animate-fadeIn">
          <div className="card p-5">
            <h3 className="font-display font-bold mb-3">Последние заявки</h3>
            {applications.slice(0,3).length === 0 ? (
              <div className="text-center py-6 text-[var(--muted)] text-sm">
                <p className="mb-2">Заявок пока нет</p>
                <Link href="/apply" className="btn-primary text-sm">Подать заявку</Link>
              </div>
            ) : applications.slice(0,3).map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div>
                  <p className="text-sm font-medium">{a.festival?.name}</p>
                  <p className="text-xs text-[var(--muted)]">{TYPE_MAP[a.type]}</p>
                </div>
                <span className={STATUS_MAP[a.status]?.cls}>{STATUS_MAP[a.status]?.label}</span>
              </div>
            ))}
            <Link href="/my-applications" className="text-xs text-brand-500 hover:underline mt-2 block">Все заявки →</Link>
          </div>
          <div className="card p-5">
            <h3 className="font-display font-bold mb-3">Уведомления</h3>
            {notifications.slice(0,3).length === 0 ? (
              <p className="text-sm text-[var(--muted)] py-4 text-center">Нет уведомлений</p>
            ) : notifications.slice(0,3).map(n => (
              <div key={n.id} className={`py-2 border-b border-[var(--border)] last:border-0 ${!n.isRead ? 'opacity-100' : 'opacity-60'}`}>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-[var(--muted)] line-clamp-1">{n.message}</p>
              </div>
            ))}
            <Link href="/notifications" className="text-xs text-brand-500 hover:underline mt-2 block">Все уведомления →</Link>
          </div>
        </div>
      )}

      {/* Applications */}
      {tab === 'applications' && (
        <div className="space-y-3 animate-fadeIn">
          {applications.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-[var(--muted)] mb-4">Заявок нет</p>
              <Link href="/apply" className="btn-primary">Подать заявку</Link>
            </div>
          ) : applications.map(a => (
            <div key={a.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={STATUS_MAP[a.status]?.cls}>{STATUS_MAP[a.status]?.label}</span>
                    <span className="text-xs text-[var(--muted)]">{TYPE_MAP[a.type]}</span>
                  </div>
                  <p className="font-medium">{a.festival?.name}</p>
                  {a.filmTitle && <p className="text-sm text-[var(--muted)]">🎬 {a.filmTitle}</p>}
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-1"><Calendar size={10}/>{formatDate(a.createdAt)}</p>
                </div>
                <Link href={`/festivals/${a.festival?.slug}`} className="btn-outline text-xs py-1.5 px-3">Фестиваль</Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Favorites */}
      {tab === 'favorites' && (
        <div className="animate-fadeIn">
          {favorites.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">❤️</p>
              <p className="text-[var(--muted)] mb-4">Нет избранных фестивалей</p>
              <Link href="/festivals" className="btn-primary">Смотреть фестивали</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {favorites.map(f => (
                <Link key={f.id} href={`/festivals/${f.festival?.slug}`} className="card-hover p-4">
                  <h3 className="font-display font-bold">{f.festival?.name}</h3>
                  <p className="text-sm text-[var(--muted)]">{f.festival?.city}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tickets */}
      {tab === 'tickets' && (
        <div className="animate-fadeIn">
          {tickets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🎫</p>
              <p className="text-[var(--muted)] mb-4">Билетов нет</p>
              <Link href="/tickets" className="btn-primary">Купить билет</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map(t => {
                const tt = TICKET_TYPE_MAP[t.type]
                return (
                  <div key={t.id} className="card p-4">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-medium">{t.festival?.name}</p>
                        <p className="text-sm text-[var(--muted)]">{tt?.label} · {tt?.price}</p>
                        <p className="font-mono text-xs mt-1">{t.qrCode}</p>
                      </div>
                      <span className={`badge ${t.isUsed ? 'bg-gray-100 text-gray-500' : 'status-approved'}`}>
                        {t.isUsed ? 'Использован' : 'Активен'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="space-y-3 animate-fadeIn">
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell size={36} className="mx-auto text-[var(--muted)] mb-3"/>
              <p className="text-[var(--muted)]">Нет уведомлений</p>
            </div>
          ) : notifications.map(n => (
            <div key={n.id} className={`card p-4 ${!n.isRead ? 'border-brand-200' : ''}`}>
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="font-medium text-sm">{n.title}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{n.message}</p>
                </div>
                {!n.isRead && <div className="w-2 h-2 rounded-full bg-brand-500 mt-1 shrink-0"/>}
              </div>
              {n.link && <Link href={n.link} className="text-xs text-brand-500 hover:underline mt-1 block">Перейти →</Link>}
            </div>
          ))}
          <Link href="/notifications" className="btn-outline text-sm w-full justify-center">Все уведомления</Link>
        </div>
      )}
    </div>
  )
}
