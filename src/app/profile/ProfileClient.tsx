'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { User, Film, Heart, Ticket, Bell, Star, MapPin, Calendar, Edit2, Save, X, Camera } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const STATUS_MAP_KEYS: Record<string, { labelKey: string; cls: string }> = {
  PENDING:  { labelKey: 'appStatusPending',  cls: 'status-pending' },
  REVIEWING:{ labelKey: 'appStatusReviewing',cls: 'status-review' },
  APPROVED: { labelKey: 'appStatusApproved', cls: 'status-approved' },
  REJECTED: { labelKey: 'appStatusRejected', cls: 'status-rejected' },
}
const TYPE_MAP_KEYS: Record<string, string> = {
  DIRECTOR:'appTypeDirector', TEAM:'appTypeTeam', AUDIENCE:'appTypeAudience',
  ONLINE:'appTypeOnline', PRESS:'appTypePress', SPONSOR:'appTypeSponsor', CREATOR:'appTypeCreator',
}
const TICKET_TYPE_MAP: Record<string, { labelKey: string; price: string }> = {
  STANDARD:{ labelKey:'ticketStandardLabel', price:'3 000 ₸' },
  VIP:     { labelKey:'ticketVipLabel',       price:'15 000 ₸' },
  PRESS:   { labelKey:'ticketPressLabel',     price:'' },
  ONLINE:  { labelKey:'ticketOnlineLabel',    price:'500 ₸' },
  INDUSTRY:{ labelKey:'ticketIndustryLabel',  price:'8 000 ₸' },
}

interface Props {
  user: any; applications: any[]; favorites: any[]; tickets: any[]; notifications: any[]
}

export function ProfileClient({ user, applications, favorites, tickets, notifications }: Props) {
  const { t } = useLang()
  const [tab, setTab] = useState('overview')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: user?.name||'', city: user?.city||'', bio: user?.bio||'' })
  const [savedForm, setSavedForm] = useState(form)
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatar || '')
  const [avatarLoading, setAvatarLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const unread = notifications.filter(n => !n.isRead).length

  const TABS = [
    { id:'overview',      labelKey:'profileTabOverview',      icon:User },
    { id:'applications',  labelKey:'profileTabApplications',  icon:Film },
    { id:'favorites',     labelKey:'profileTabFavorites',     icon:Heart },
    { id:'tickets',       labelKey:'profileTabTickets',       icon:Ticket },
    { id:'notifications', labelKey:'profileTabNotifications', icon:Bell },
  ]

  const saveProfile = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t('editSaveError'))
      setSavedForm(form)
      setEditing(false)
      toast.success(t('editSaveSuccess'))
    } catch (err: any) {
      toast.error(err.message || t('editSaveError'))
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => { setForm(savedForm); setEditing(false) }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error(t('profileAvatarImageOnly')); return }
    if (file.size > 2 * 1024 * 1024) { toast.error(t('profileAvatarMaxSize')); return }
    setAvatarLoading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      const res = await fetch('/api/profile/avatar', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t('profileAvatarUploadError'))
      setAvatarUrl(data.avatarUrl)
      toast.success(t('profileAvatarUpdated'))
    } catch (err: any) {
      toast.error(err.message || t('profileAvatarUploadError'))
    } finally {
      setAvatarLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 page-enter">

      {/* Profile Header Card */}
      <div className="card p-4 sm:p-6 mb-6 animate-fadeInUp">
        <div className="flex gap-3 sm:gap-4">
          <div className="relative shrink-0">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange}/>
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-display text-xl sm:text-2xl font-bold overflow-hidden">
              {avatarUrl
                ? <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover"/>
                : form.name?.charAt(0) || 'U'
              }
            </div>
            <button
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface)] transition-colors disabled:opacity-50"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarLoading}
            >
              {avatarLoading
                ? <span className="w-3 h-3 border border-brand-500 border-t-transparent rounded-full animate-spin"/>
                : <Camera size={12} className="text-[var(--muted)]"/>
              }
            </button>
          </div>

          <div className="flex-1 min-w-0">
            {!editing ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h1 className="font-display text-lg sm:text-2xl font-bold truncate">{form.name}</h1>
                    <p className="text-xs sm:text-sm text-[var(--muted)] truncate">{user?.email}</p>
                    {form.city && (
                      <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-0.5">
                        <MapPin size={11}/>{form.city}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setEditing(true)}
                    className="shrink-0 btn-outline text-xs flex items-center gap-1.5 px-2.5 py-1.5"
                  >
                    <Edit2 size={13}/>
                    <span className="hidden sm:inline">{t('editProfile')}</span>
                  </button>
                </div>
                {form.bio && (
                  <p className="text-xs sm:text-sm text-[var(--muted)] mt-2 line-clamp-2">{form.bio}</p>
                )}
                {user?.role === 'ADMIN' && (
  <Link href="/admin" className="badge bg-dark text-white mt-2 inline-flex">👑 {t('admin')}</Link>
)}
{user?.role === 'PRESS' && (
  <span className="badge bg-blue-100 text-blue-700 mt-2 inline-flex">🎙️ Пресса</span>
)}
              </>
            ) : (
              <div className="space-y-2 w-full">
                <input
                  value={form.name}
                  onChange={e => setForm(p=>({...p,name:e.target.value}))}
                  placeholder={t('name')}
                  className="input-base text-sm w-full"
                />
                <input
                  value={form.city}
                  onChange={e => setForm(p=>({...p,city:e.target.value}))}
                  placeholder={t('city')}
                  className="input-base text-sm w-full"
                />
                <textarea
                  value={form.bio}
                  onChange={e => setForm(p=>({...p,bio:e.target.value}))}
                  placeholder={t('bio')}
                  rows={2}
                  className="input-base text-sm resize-none w-full"
                />
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={saveProfile}
                    disabled={saving}
                    className="btn-primary text-sm flex items-center gap-1.5 disabled:opacity-60 flex-1 sm:flex-none justify-center"
                  >
                    {saving
                      ? <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"/>
                      : <Save size={13}/>
                    }
                    {saving ? t('loading') : t('saveChanges')}
                  </button>
                  <button onClick={cancelEdit} disabled={saving} className="btn-ghost text-sm px-3">
                    <X size={13}/>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 pt-4 border-t border-[var(--border)]">
          {[
            { v: applications.length, lKey: 'profileStatApplications' },
            { v: favorites.length,    lKey: 'profileStatFavorites' },
            { v: tickets.length,      lKey: 'profileStatTickets' },
          ].map(({ v, lKey }) => (
            <div key={lKey} className="text-center">
              <p className="font-display text-lg sm:text-xl font-bold">{v}</p>
              <p className="text-[10px] sm:text-xs text-[var(--muted)]">{t(lKey as any)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white border border-[var(--border)] rounded-xl p-1 mb-6 overflow-x-auto scrollbar-hide animate-fadeInUp stagger-1">
        {TABS.map(({ id, labelKey, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`tab-item flex items-center gap-1 sm:gap-1.5 whitespace-nowrap text-xs sm:text-sm px-2.5 sm:px-3 py-2 ${tab === id ? 'active' : ''}`}
          >
            <Icon size={13}/>
            <span className={id === 'notifications' ? 'hidden xs:inline' : ''}>{t(labelKey as any)}</span>
            {id === 'notifications' && unread > 0 && (
              <span className="badge bg-red-500 text-white text-[10px] px-1 min-w-[16px]">{unread}</span>
            )}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-4 animate-fadeIn">
          <div className="card p-4 sm:p-5">
            <h3 className="font-display font-bold mb-3 text-sm sm:text-base">{t('profileRecentApplications')}</h3>
            {applications.slice(0,3).length === 0 ? (
              <div className="text-center py-6 text-[var(--muted)] text-sm">
                <p className="mb-2">{t('appEmpty')}</p>
                <Link href="/apply" className="btn-primary text-sm">{t('apply')}</Link>
              </div>
            ) : applications.slice(0,3).map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0 gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{a.festival?.name}</p>
                  <p className="text-xs text-[var(--muted)]">{t(TYPE_MAP_KEYS[a.type] as any)}</p>
                </div>
                <span className={`${STATUS_MAP_KEYS[a.status]?.cls} shrink-0 text-xs`}>
                  {t(STATUS_MAP_KEYS[a.status]?.labelKey as any)}
                </span>
              </div>
            ))}
            <Link href="/my-applications" className="text-xs text-brand-500 hover:underline mt-2 block">
              {t('profileAllApplications')}
            </Link>
          </div>
          <div className="card p-4 sm:p-5">
            <h3 className="font-display font-bold mb-3 text-sm sm:text-base">{t('notificationsTitle')}</h3>
            {notifications.slice(0,3).length === 0 ? (
              <p className="text-sm text-[var(--muted)] py-4 text-center">{t('noNotifications')}</p>
            ) : notifications.slice(0,3).map(n => (
              <div key={n.id} className={`py-2 border-b border-[var(--border)] last:border-0 ${!n.isRead ? 'opacity-100' : 'opacity-60'}`}>
                <p className="text-sm font-medium truncate">{n.title}</p>
                <p className="text-xs text-[var(--muted)] line-clamp-1">{n.message}</p>
              </div>
            ))}
            <Link href="/notifications" className="text-xs text-brand-500 hover:underline mt-2 block">
              {t('profileAllNotifications')}
            </Link>
          </div>
        </div>
      )}

      {/* Applications */}
      {tab === 'applications' && (
        <div className="space-y-3 animate-fadeIn">
          {applications.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-[var(--muted)] mb-4">{t('appEmpty')}</p>
              <Link href="/apply" className="btn-primary">{t('apply')}</Link>
            </div>
          ) : applications.map(a => (
            <div key={a.id} className="card p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`${STATUS_MAP_KEYS[a.status]?.cls} text-xs`}>
                      {t(STATUS_MAP_KEYS[a.status]?.labelKey as any)}
                    </span>
                    <span className="text-xs text-[var(--muted)]">{t(TYPE_MAP_KEYS[a.type] as any)}</span>
                  </div>
                  <p className="font-medium text-sm sm:text-base">{a.festival?.name}</p>
                  {a.filmTitle && <p className="text-sm text-[var(--muted)]">🎬 {a.filmTitle}</p>}
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-1">
                    <Calendar size={10}/>{formatDate(a.createdAt)}
                  </p>
                </div>
                <Link href={`/festivals/${a.festival?.slug}`} className="btn-outline text-xs py-1.5 px-3 self-start sm:self-center shrink-0">
                  {t('appFestivalLink')}
                </Link>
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
              <p className="text-[var(--muted)] mb-4">{t('profileNoFavorites')}</p>
              <Link href="/festivals" className="btn-primary">{t('allFestivals')}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {favorites.map(f => (
                <Link key={f.id} href={`/festivals/${f.festival?.slug}`} className="card-hover p-4">
                  <h3 className="font-display font-bold text-sm sm:text-base">{f.festival?.name}</h3>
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
              <p className="text-[var(--muted)] mb-4">{t('ticketEmpty')}</p>
              <Link href="/tickets" className="btn-primary">{t('buyTicket')}</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map(tk => {
                const tt = TICKET_TYPE_MAP[tk.type]
                return (
                  <div key={tk.id} className="card p-4">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm sm:text-base truncate">{tk.festival?.name}</p>
                        <p className="text-sm text-[var(--muted)]">
                          {tt ? t(tt.labelKey as any) : tk.type}
                          {tt?.price ? ` · ${tt.price}` : ''}
                        </p>
                        <p className="font-mono text-xs mt-1 text-[var(--muted)] truncate">{tk.id}</p>
                      </div>
                      <span className={`badge shrink-0 ${
                        tk.status === 'PENDING' ? 'status-pending' :
                        tk.status === 'CANCELLED' ? 'status-rejected' :
                        tk.isUsed ? 'bg-gray-100 text-gray-500' : 'status-approved'
                      }`}>
                        {tk.status === 'PENDING' ? t('ticketStatusPending') :
                         tk.status === 'CANCELLED' ? t('ticketStatusCancelled') :
                         tk.isUsed ? t('ticketUsed') : t('profileTicketActive')}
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
              <p className="text-[var(--muted)]">{t('noNotifications')}</p>
            </div>
          ) : notifications.map(n => (
            <div key={n.id} className={`card p-4 ${!n.isRead ? 'border-brand-200' : ''}`}>
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{n.title}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{n.message}</p>
                </div>
                {!n.isRead && <div className="w-2 h-2 rounded-full bg-brand-500 mt-1 shrink-0"/>}
              </div>
              {n.link && (
                <Link href={n.link} className="text-xs text-brand-500 hover:underline mt-1.5 block">{t('notifGoTo')} →</Link>
              )}
            </div>
          ))}
          <Link href="/notifications" className="btn-outline text-sm w-full justify-center flex">
            {t('profileAllNotifications')}
          </Link>
        </div>
      )}
    </div>
  )
}
