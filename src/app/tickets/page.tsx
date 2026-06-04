'use client'
// src/app/tickets/page.tsx
import { Suspense } from 'react'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Ticket, QrCode, CheckCircle, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPES = [
  { id: 'STANDARD', label: 'Стандарт', price: 3000, desc: 'Доступ ко всем публичным показам', qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/3000.jpg' },
  { id: 'VIP',      label: 'VIP',      price: 15000, desc: 'VIP-зона, приёмы, встречи с режиссёрами', qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/15000.jpg' },
  { id: 'INDUSTRY', label: 'Индустрия',price: 8000, desc: 'Питчинги, копродукционный рынок', qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/5000.jpg' },
  { id: 'ONLINE',   label: 'Онлайн',   price: 500, desc: 'Онлайн-трансляции со всего мира', qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/500.jpg' },
]

const FESTIVALS = [
  { id: 'eurasia-iff', name: 'Евразия IFF' },
  { id: 'almaty-film-festival', name: 'Almaty Film Festival' },
  { id: 'astana-iff', name: 'Astana IFF' },
  { id: 'astana-eco-film', name: 'Astana Eco Film' },
  { id: 'turan-film-festival', name: 'Turan Film Festival' },
]

function TicketsContent() {
  const { data: session } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [festivalSlug, setFestivalSlug] = useState(searchParams.get('festival') || '')
  const [ticketType, setTicketType] = useState('STANDARD')
  const [purchasing, setPurchasing] = useState(false)
  const [ticket, setTicket] = useState<any>(null)

  const selectedType = TYPES.find(t => t.id === ticketType)

  const buy = async () => {
    if (!session) { toast.error('Войдите для покупки билета'); router.push('/auth/login'); return }
    if (!festivalSlug) { toast.error('Выберите фестиваль'); return }
    setPurchasing(true)
    try {
      const fRes = await fetch(`/api/festivals?slug=${festivalSlug}`)
      const fData = await fRes.json()
      const festival = fData.festivals?.[0]
      if (!festival) { toast.error('Фестиваль не найден'); return }

      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ festivalId: festival.id, type: ticketType }),
      })
      const data = await res.json()
      if (res.ok) {
        setTicket({ ...data, ticketType })
        toast.success('Билет куплен!')
      } else {
        toast.error(data.error || 'Ошибка покупки')
      }
    } finally {
      setPurchasing(false)
    }
  }

  if (ticket) {
    const paidType = TYPES.find(t => t.id === ticket.ticketType)
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <CheckCircle size={56} className="text-emerald-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-2">Билет куплен!</h1>
        <p className="text-[var(--muted)] mb-6">Оплатите и покажите QR-код на входе</p>

        <div className="card p-6 mb-4">
          <div className="text-sm font-semibold mb-1">{ticket.ticket?.festival?.name}</div>
          <div className="text-xs text-[var(--muted)] mb-4">
            {paidType?.label} · {paidType?.price.toLocaleString()} ₸
          </div>
          {ticket.qrCode && (
            <img src={ticket.qrCode} alt="QR билет" className="w-40 h-40 mx-auto rounded-xl border border-[var(--border)] mb-3" />
          )}
          <div className="font-mono text-sm text-brand-500 font-bold">{ticket.ticket?.id}</div>
        </div>

        {/* ✅ QR для оплаты */}
        <div className="card p-6 mb-6">
          <p className="text-sm font-semibold mb-1">Оплата через Halyk Bank</p>
          <p className="text-xs text-[var(--muted)] mb-4">
            Отсканируйте QR и переведите ровно{' '}
            <span className="font-bold text-brand-500">{paidType?.price.toLocaleString()} ₸</span>
          </p>
          <img
            src={paidType?.qr}
            alt="QR оплата"
            className="w-44 h-44 mx-auto rounded-xl border border-[var(--border)]"
          />
          <p className="text-xs text-[var(--muted)] mt-3">
            После оплаты билет будет активирован в течение 24 часов
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Link href="/profile" className="btn-primary">В личный кабинет</Link>
          <button onClick={() => setTicket(null)} className="btn-outline">Купить ещё</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Купить билет</h1>
      <p className="text-[var(--muted)] mb-8">Выберите тип аккредитации и получите QR-билет</p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Фестиваль</label>
          <select value={festivalSlug} onChange={e => setFestivalSlug(e.target.value)} className="select-base">
            <option value="">Выберите фестиваль</option>
            {FESTIVALS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-3">Тип билета</label>
          <div className="grid sm:grid-cols-2 gap-3">
            {TYPES.map(t => (
              <button
                key={t.id}
                onClick={() => setTicketType(t.id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  ticketType === t.id ? 'border-brand-500 bg-brand-50' : 'border-[var(--border)] bg-white hover:border-brand-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">{t.label}</span>
                  <span className="font-bold text-brand-500">{t.price.toLocaleString()} ₸</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-[var(--muted)]">Итого к оплате</div>
              <div className="font-display text-2xl font-bold text-brand-500">
                {(selectedType?.price || 0).toLocaleString()} ₸
              </div>
            </div>
            <button onClick={buy} disabled={purchasing || !festivalSlug} className="btn-primary">
              <QrCode size={16} />
              {purchasing ? 'Оформляем...' : 'Купить билет'}
            </button>
          </div>

          <div className="card p-5 flex items-center justify-between">
  <div>
    <div className="text-sm text-[var(--muted)]">Итого к оплате</div>
    <div className="font-display text-2xl font-bold text-brand-500">
      {(selectedType?.price || 0).toLocaleString()} ₸
    </div>
  </div>
  <button onClick={buy} disabled={purchasing || !festivalSlug} className="btn-primary">
    <QrCode size={16} />
    {purchasing ? 'Оформляем...' : 'Купить билет'}
  </button>
</div>
        </div>

        {!session && (
          <p className="text-sm text-center text-[var(--muted)]">
            <Link href="/auth/login" className="text-brand-500 hover:underline">Войдите</Link>, чтобы купить билет
          </p>
        )}
      </div>
    </div>
  )
}

export default function TicketsPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-10 text-center text-[var(--muted)]">Загрузка...</div>}>
      <TicketsContent />
    </Suspense>
  )
}
