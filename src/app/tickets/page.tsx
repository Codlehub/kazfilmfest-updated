'use client'
import { Suspense } from 'react'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { QrCode, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLang } from '@/lib/i18n'
import { isFestivalPast } from '@/lib/utils'

const TICKET_TYPES = [
  { id: 'STANDARD', labelKey: 'ticketStandardLabel', descKey: 'ticketStandardDesc', price: 3000,  qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/3k.jpg' },
  { id: 'VIP',      labelKey: 'ticketVipDesc',        descKey: 'ticketVipDesc',       price: 15000, qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/15k.jpg' },
  { id: 'INDUSTRY', labelKey: 'ticketIndustryLabel',  descKey: 'ticketIndustryDesc',  price: 8000,  qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/5k.jpg' },
  { id: 'ONLINE',   labelKey: 'ticketOnlineLabel',    descKey: 'ticketOnlineDesc',    price: 500,   qr: 'https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/tickets/05k.jpg' },
] as const

function TicketsContent() {
  const { data: session } = useSession()
  const { t } = useLang()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [festivalSlug, setFestivalSlug] = useState(searchParams.get('festival') || '')
  const [ticketType, setTicketType] = useState<typeof TICKET_TYPES[number]['id']>('STANDARD')
  const [purchasing, setPurchasing] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [ticket, setTicket] = useState<any>(null)
  const [festivals, setFestivals] = useState<{ id: string; name: string; slug: string }[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetch('/api/festivals')
      .then(r => r.json())
      // Билеты продаются только на фестивали, которые ещё не прошли
      .then(data => setFestivals((data.festivals || []).filter((f: any) => !isFestivalPast(f))))
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  const selectedType = TICKET_TYPES.find(tp => tp.id === ticketType)

  const buy = async () => {
    if (!session) { toast.error(t('ticketErrLogin')); router.push('/auth/login'); return }
    if (!festivalSlug) { toast.error(t('ticketErrFestival')); return }
    if (!accepted) { toast.error(t('consentRequired')); return }
    const festival = festivals.find(f => f.slug === festivalSlug)
    if (!festival) { toast.error(t('ticketErrNotFound')); return }
    setPurchasing(true)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ festivalId: festival.id, type: ticketType, acceptOffer: accepted }),
      })
      const data = await res.json()
      if (res.ok) {
        setTicket({ ...data, ticketType })
        toast.success(t('ticketSuccess'))
      } else {
        toast.error(data.error || t('ticketErrPurchase'))
      }
    } finally {
      setPurchasing(false)
    }
  }

  if (ticket) {
    const paidType = TICKET_TYPES.find(tp => tp.id === ticket.ticketType)
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <CheckCircle size={56} className="text-emerald-500 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-2">{t('ticketBought')}</h1>
        <p className="text-[var(--muted)] mb-6">{t('ticketBoughtDesc')}</p>

        <div className="card p-6 mb-6">
          <p className="text-sm font-semibold mb-1">{t('ticketPayment')}</p>
          <p className="text-xs text-[var(--muted)] mb-4">
            {t('ticketScanQr')}{' '}
            <span className="font-bold text-brand-600">{paidType?.price.toLocaleString()} ₸</span>
          </p>
          <img
            src={paidType?.qr}
            alt="QR"
            className="w-44 h-44 mx-auto rounded-xl border border-[var(--border)]"
          />
          {ticket.ticket?.id && (
            <p className="text-xs text-[var(--muted)] mt-3">
              {t('ticketPaymentComment')}:{' '}
              <span className="font-mono font-bold text-[var(--text)]">{ticket.ticket.id}</span>
            </p>
          )}
          <p className="text-xs text-[var(--muted)] mt-3">{t('ticketActivation')}</p>
        </div>

        <div className="flex gap-3 justify-center">
          <Link href="/my-tickets" className="btn-primary">{t('myTicketsTitle')}</Link>
          <button onClick={() => setTicket(null)} className="btn-outline">{t('ticketBuyAnother')}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">{t('ticketsTitle')}</h1>
      <p className="text-[var(--muted)] mb-8">{t('ticketsDesc')}</p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">{t('fieldFestival')}</label>
          <select value={festivalSlug} onChange={e => setFestivalSlug(e.target.value)} className="select-base" aria-label={t('fieldFestival')}>
            <option value="">{t('ticketSelectFestival')}</option>
            {festivals.map(f => (
              <option key={f.id} value={f.slug}>{f.name}</option>
            ))}
          </select>
          {loaded && festivals.length === 0 && (
            <p className="text-sm text-[var(--muted)] mt-2">{t('ticketNoUpcoming')}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-3">{t('ticketSelectType')}</label>
          <div className="grid sm:grid-cols-2 gap-3">
            {TICKET_TYPES.map(tp => (
              <button
                key={tp.id}
                onClick={() => setTicketType(tp.id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  ticketType === tp.id
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-[var(--border)] bg-white hover:border-brand-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">
                    {tp.id === 'VIP' ? 'VIP' : t(tp.labelKey as any)}
                  </span>
                  <span className="font-bold text-brand-600">{tp.price.toLocaleString()} ₸</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{t(tp.descKey as any)}</p>
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs text-[var(--muted)] leading-relaxed">
          <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="mt-0.5 shrink-0" />
          <span>
            {t('consentOfferBefore')}<Link href="/offer" target="_blank" className="text-brand-600 underline">{t('consentOfferLink')}</Link>{t('consentOfferAfter')}
          </span>
        </label>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-[var(--muted)]">{t('ticketTotal')}</div>
              <div className="font-display text-2xl font-bold text-brand-600">
                {(selectedType?.price || 0).toLocaleString()} ₸
              </div>
            </div>
            <button onClick={buy} disabled={purchasing || !festivalSlug} className="btn-primary">
              <QrCode size={16} />
              {purchasing ? t('ticketProcessing') : t('buyTicket')}
            </button>
          </div>
        </div>

        {!session && (
          <p className="text-sm text-center text-[var(--muted)]">
            <Link href="/auth/login" className="text-brand-600 underline">{t('login')}</Link>
            {' '}{t('ticketLoginHint')}
          </p>
        )}
      </div>
    </div>
  )
}

export default function TicketsPage() {
  const { t } = useLang()
  return (
    <Suspense fallback={
      <div className="max-w-2xl mx-auto px-4 py-10 text-center text-[var(--muted)]">
        {t('loading')}
      </div>
    }>
      <TicketsContent />
    </Suspense>
  )
}
