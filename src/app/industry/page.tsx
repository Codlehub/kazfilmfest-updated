'use client'
import { useState, useEffect, useCallback } from 'react'
import { Calendar, MapPin, ChevronDown, ChevronUp, Send, Users } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { ShareButtons } from '@/components/ui/ShareButtons'
import toast from 'react-hot-toast'

const TYPE_COLORS: Record<string, string> = {
  'Питчинг':     'bg-violet-100 text-violet-700 border-violet-200',
  'Воркшоп':     'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Мастер-класс':'bg-blue-100 text-blue-700 border-blue-200',
}

const TYPE_ICONS: Record<string, string> = {
  'Питчинг': '💼', 'Воркшоп': '✏️', 'Мастер-класс': '🎓',
}

function EventCard({ event, isRegistered, onRegister, onCancel }: {
  event: any
  isRegistered: boolean
  onRegister: (id: string) => Promise<void>
  onCancel: (id: string) => Promise<void>
}) {
  const { data: session } = useSession()
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)

  const applied = event.applied || 0
  const spots = event.spots || 20
  const pct = Math.min(100, Math.round((applied / spots) * 100))
  const isFull = applied >= spots

  const handleRegister = async () => {
    if (!session) { toast.error('Войдите чтобы записаться'); return }
    setLoading(true)
    await onRegister(event.id)
    setLoading(false)
  }

  const handleCancel = async () => {
    if (!confirm('Отменить регистрацию?')) return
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
            <span className={`badge border ${TYPE_COLORS[event.type] || 'bg-gray-100 text-gray-600'}`}>{event.type}</span>
            {event.isOnline && <span className="badge bg-sky-50 text-sky-700 border border-sky-200">Онлайн</span>}
            {isFull && <span className="badge bg-red-50 text-red-600 border border-red-200">Мест нет</span>}
          </div>
          <p className="text-xs font-semibold text-dark shrink-0">{event.fee || 'Бесплатно'}</p>
        </div>

        <h3 className="font-display font-bold text-lg leading-snug mb-2">{event.title}</h3>
        <p className="text-sm text-[var(--muted)] mb-3">{event.description}</p>

        <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)] mb-3">
          <span className="flex items-center gap-1">
            <Calendar size={11}/>
            {new Date(event.date).toLocaleDateString('ru', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          {event.location && <span className="flex items-center gap-1"><MapPin size={11}/>{event.location}</span>}
          {event.deadline && <span className="font-medium text-dark">Дедлайн: {event.deadline}</span>}
        </div>

        {/* Прогресс мест */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-[var(--muted)] mb-1">
            <span className="flex items-center gap-1"><Users size={10}/> Занято мест: {applied}/{spots}</span>
            <span className={pct >= 90 ? 'text-red-500 font-semibold' : ''}>{pct}%</span>
          </div>
          <div className="h-1.5 bg-[var(--surface)] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-brand-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setExpanded(!expanded)} className="btn-outline text-sm flex items-center gap-1">
            {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
            {expanded ? 'Свернуть' : 'Подробнее'}
          </button>

          {isRegistered ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">✓ Вы записаны</span>
              <button onClick={handleCancel} disabled={loading}
                className="text-xs text-red-500 hover:underline">
                Отменить
              </button>
            </div>
          ) : isFull ? (
            <span className="text-xs text-red-500 font-medium self-center">Все места заняты</span>
          ) : !session ? (
            <Link href="/auth/login" className="btn-primary text-sm">
              Войти для записи
            </Link>
          ) : (
            <button onClick={handleRegister} disabled={loading} className="btn-primary text-sm">
              {loading ? 'Загрузка...' : event.type === 'Питчинг' ? '💼 Подать заявку' : '✏️ Записаться'}
            </button>
          )}
        </div>

        {expanded && (
          <div className="mt-4 p-4 bg-[var(--surface)] rounded-xl text-sm text-dark leading-relaxed animate-fadeIn">
            {event.description}
            {event.link && (
              <a href={event.link} target="_blank" rel="noopener noreferrer"
                className="block mt-3 text-brand-600 hover:underline text-xs">
                Подробнее →
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function IndustryPage() {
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
      toast.error('Ошибка загрузки')
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchEvents() }, [fetchEvents])

  const handleRegister = async (eventId: string) => {
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Ошибка'); return }
      setRegisteredIds(prev => [...prev, eventId])
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, applied: data.applied } : e))
      toast.success('Вы успешно записались!')
    } catch {
      toast.error('Ошибка сети')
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
      if (!res.ok) { toast.error(data.error || 'Ошибка'); return }
      setRegisteredIds(prev => prev.filter(id => id !== eventId))
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, applied: data.applied } : e))
      toast.success('Регистрация отменена')
    } catch {
      toast.error('Ошибка сети')
    }
  }

  const types = ['all', 'Питчинг', 'Воркшоп', 'Мастер-класс']
  const filtered = activeType === 'all' ? events : events.filter(e => e.type === activeType)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">Индустрия</h1>
        <p className="text-[var(--muted)]">Питчинги, мастер-классы, воркшопы и копродукционные рынки</p>
      </div>

      <div className="bg-dark text-white rounded-2xl p-6 mb-8 relative overflow-hidden animate-fadeInUp stagger-1">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl"/>
        <div className="relative">
          <div className="badge bg-brand-500 text-white mb-3">Казахстанский питчинг 2025</div>
          <h2 className="font-display text-2xl font-bold mb-2">Призовой фонд — 50M тенге</h2>
          <p className="text-white/60 mb-4 max-w-lg">Конкурс кинопроектов для независимых авторов. Победители получают финансирование и поддержку в продакшне.</p>
          <button onClick={() => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary">Подать проект →</button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-6 animate-fadeInUp stagger-2">
        {types.map(t => (
          <button key={t} onClick={() => setActiveType(t)} className={`tab-item ${activeType === t ? 'active' : ''}`}>
            {t === 'all' ? 'Все события' : t}
          </button>
        ))}
      </div>

      <div id="events" className="space-y-4">
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-3"/>
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"/>
              <div className="h-3 bg-gray-100 rounded w-full mb-4"/>
              <div className="h-2 bg-gray-200 rounded w-full"/>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <p className="text-center text-[var(--muted)] py-10">Событий нет</p>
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
