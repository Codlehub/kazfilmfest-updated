'use client'
import { useState, useEffect, useCallback } from 'react'
import { Calendar, MapPin, ChevronDown, ChevronUp, Users } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useLang } from '@/lib/i18n'

function EventCard({ event, isRegistered, onRegister, onCancel }: {
  event: any
  isRegistered: boolean
  onRegister: (id: string) => Promise<void>
  onCancel: (id: string) => Promise<void>
}) {
  const { data: session } = useSession()
  const { t } = useLang()
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)

  const applied = event.applied || 0
  const spots = event.spots || 20
  const pct = Math.min(100, Math.round((applied / spots) * 100))
  const isFull = applied >= spots

  // Translate event type for display
  const TYPE_LABEL: Record<string, string> = {
    'Питчинг':      t('typePitching'),
    'Воркшоп':      t('typeWorkshop'),
    'Мастер-класс': t('typeMasterclass'),
  }
  const TYPE_COLORS: Record<string, string> = {
    'Питчинг':      'bg-violet-100 text-violet-700 border-violet-200',
    'Воркшоп':      'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Мастер-класс': 'bg-blue-100 text-blue-700 border-blue-200',
  }
  const TYPE_ICONS: Record<string, string> = {
    'Питчинг': '💼', 'Воркшоп': '✏️', 'Мастер-класс': '🎓',
  }

  const handleRegister = async () => {
    if (!session) { toast.error(t('industryErrLogin')); return }
    setLoading(true)
    await onRegister(event.id)
    setLoading(false)
  }

  const handleCancel = async () => {
    if (!confirm(t('industryCancelConfirm'))) return
    setLoading(true)
    await onCancel(event.id)
    setLoading(false)
  }

  return (
    <div className="card overflow-hidden animate-fadeInUp">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl">{TYPE_ICONS[event.type] || '📌'}</span>
            <span className={`badge border ${TYPE_COLORS[event.type] || 'bg-gray-100 text-gray-600'}`}>
              {TYPE_LABEL[event.type] || event.type}
            </span>
            {event.isOnline && (
              <span className="badge bg-sky-50 text-sky-700 border border-sky-200">{t('industryOnline')}</span>
            )}
            {isFull && (
              <span className="badge bg-red-50 text-red-600 border border-red-200">{t('industryNoSpots')}</span>
            )}
          </div>
          <p className="text-xs font-semibold text-dark shrink-0">{event.fee || t('industryFree')}</p>
        </div>

        <h3 className="font-display font-bold text-lg leading-snug mb-2">{event.title}</h3>
        <p className="text-sm text-[var(--muted)] mb-3">{event.description}</p>

        <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)] mb-3">
          <span className="flex items-center gap-1">
            <Calendar size={11}/>
            {new Date(event.date).toLocaleDateString('ru', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          {event.location && (
            <span className="flex items-center gap-1"><MapPin size={11}/>{event.location}</span>
          )}
          {event.deadline && (
            <span className="font-medium text-dark">{t('industryDeadline')} {event.deadline}</span>
          )}
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs text-[var(--muted)] mb-1">
            <span className="flex items-center gap-1">
              <Users size={10}/> {t('industrySeats')}: {applied}/{spots}
            </span>
            <span className={pct >= 90 ? 'text-red-500 font-semibold' : ''}>{pct}%</span>
          </div>
          <div className="h-1.5 bg-[var(--surface)] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-brand-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setExpanded(!expanded)} className="btn-outline text-sm flex items-center gap-1">
            {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
            {expanded ? t('industryCollapse') : t('industryExpand')}
          </button>

          {isRegistered ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-600 font-medium">{t('industryRegistered')}</span>
              <button onClick={handleCancel} disabled={loading} className="text-xs text-red-500 hover:underline">
                {t('industryCancelReg')}
              </button>
            </div>
          ) : isFull ? (
            <span className="text-xs text-red-500 font-medium self-center">{t('industryAllSpotsTaken')}</span>
          ) : !session ? (
            <Link href="/auth/login" className="btn-primary text-sm">{t('industryLoginToRegister')}</Link>
          ) : (
            <button onClick={handleRegister} disabled={loading} className="btn-primary text-sm">
              {loading ? t('loading') : event.type === 'Питчинг' ? t('industryApplyPitch') : t('industrySignUpEvent')}
            </button>
          )}
        </div>

        {expanded && (
          <div className="mt-4 p-4 bg-[var(--surface)] rounded-xl text-sm text-dark leading-relaxed animate-fadeIn">
            {event.description}
            {event.link && (
              <a href={event.link} target="_blank" rel="noopener noreferrer"
                className="block mt-3 text-brand-600 hover:underline text-xs">
                {t('industryReadMore')}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function IndustryPage() {
  const { t } = useLang()
  const [events, setEvents] = useState<any[]>([])
  const [registeredIds, setRegisteredIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [activeType, setActiveType] = useState('all')

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/events')
      const data = await res.json()
      setEvents(data.events || [])
      setRegisteredIds(data.registeredIds || [])
    } catch {
      toast.error(t('industryErrLoad'))
    }
    setLoading(false)
  }, [t])

  useEffect(() => { fetchEvents() }, [fetchEvents])

  const handleRegister = async (eventId: string) => {
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || t('industryErrNetwork')); return }
      setRegisteredIds(prev => [...prev, eventId])
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, applied: data.applied } : e))
      toast.success(t('industryRegSuccess'))
    } catch {
      toast.error(t('industryErrNetwork'))
    }
  }

  const handleCancel = async (eventId: string) => {
    try {
      const res = await fetch('/api/events', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || t('industryErrNetwork')); return }
      setRegisteredIds(prev => prev.filter(id => id !== eventId))
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, applied: data.applied } : e))
      toast.success(t('industryCancelSuccess'))
    } catch {
      toast.error(t('industryErrNetwork'))
    }
  }

  // Filter tabs use DB keys, labels are translated
  const TYPE_TABS = [
    { id: 'all',          label: t('industryAllEvents') },
    { id: 'Питчинг',      label: t('typePitching') },
    { id: 'Воркшоп',      label: t('typeWorkshop') },
    { id: 'Мастер-класс', label: t('typeMasterclass') },
  ]

  const filtered = activeType === 'all' ? events : events.filter(e => e.type === activeType)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">{t('industryTitle')}</h1>
        <p className="text-[var(--muted)]">{t('industryDesc')}</p>
      </div>

      <div className="bg-dark text-white rounded-2xl p-6 mb-8 relative overflow-hidden animate-fadeInUp stagger-1">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl"/>
        <div className="relative">
          <div className="badge bg-brand-500 text-white mb-3">{t('industryBannerBadge')}</div>
          <h2 className="font-display text-2xl font-bold mb-2">{t('industryBannerTitle')}</h2>
          <p className="text-white/60 mb-4 max-w-lg">{t('industryBannerDesc')}</p>
          <button
            onClick={() => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary"
          >
            {t('industryBannerBtn')}
          </button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-6 animate-fadeInUp stagger-2">
        {TYPE_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveType(tab.id)}
            className={`tab-item ${activeType === tab.id ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div id="events" className="space-y-4">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-3"/>
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"/>
              <div className="h-3 bg-gray-100 rounded w-full mb-4"/>
              <div className="h-2 bg-gray-200 rounded w-full"/>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <p className="text-center text-[var(--muted)] py-10">{t('industryNoEvents')}</p>
        ) : (
          filtered.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isRegistered={registeredIds.includes(event.id)}
              onRegister={handleRegister}
              onCancel={handleCancel}
            />
          ))
        )}
      </div>
    </div>
  )
}
