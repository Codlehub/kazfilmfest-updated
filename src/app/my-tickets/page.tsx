'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { QrCode, Download, Calendar, MapPin, Ticket } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

type MyTicket = {
  id: string
  type: string
  price: number
  status: 'PENDING' | 'PAID' | 'CANCELLED'
  isUsed: boolean
  // QR для входа сервер отдаёт только после подтверждения оплаты
  qrCode: string | null
  festival: { name: string; city: string; startDate: string | null }
}

const STATUS_CLASS: Record<MyTicket['status'], string> = {
  PENDING: 'status-pending',
  PAID: 'status-approved',
  CANCELLED: 'status-rejected',
}

export default function MyTicketsPage() {
  const { t, lang } = useLang()
  const [tickets, setTickets] = useState<MyTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [showQr, setShowQr] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/tickets')
      .then(r => r.json())
      .then(data => setTickets(data.tickets || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const TYPE_INFO: Record<string, { label: string; color: string; icon: string }> = {
    STANDARD: { label: t('ticketStandardLabel'),  color: 'bg-gray-100 text-gray-700',            icon: '🎫' },
    VIP:      { label: 'VIP',                     color: 'bg-amber-100 text-amber-700',           icon: '⭐' },
    PRESS:    { label: t('appTypePress'),          color: 'bg-blue-100 text-blue-700',             icon: '✍️' },
    ONLINE:   { label: t('ticketOnlineLabel'),     color: 'bg-violet-100 text-violet-700',         icon: '📡' },
    INDUSTRY: { label: t('ticketIndustryLabel'),   color: 'bg-emerald-100 text-emerald-700',       icon: '🏭' },
  }

  const STATUS_LABEL: Record<MyTicket['status'], string> = {
    PENDING: t('ticketStatusPending'),
    PAID: t('ticketStatusPaid'),
    CANCELLED: t('ticketStatusCancelled'),
  }

  const locale = lang === 'en' ? 'en-GB' : lang === 'kz' ? 'kk-KZ' : 'ru-RU'
  const formatDate = (date: string | null) =>
    date ? new Date(date).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

  const download = (ticket: MyTicket) => {
    if (!ticket.qrCode) return
    const link = document.createElement('a')
    link.href = ticket.qrCode
    link.download = `kazfilmfest-${ticket.id}.png`
    link.click()
    toast.success(t('ticketDownloaded'))
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-1">{t('myTicketsTitle')}</h1>
        <p className="text-[var(--muted)] text-sm">{t('myTicketsDesc')}</p>
      </div>

      {loading ? null : tickets.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🎫</div>
          <h2 className="font-display text-lg font-bold mb-2">{t('ticketEmpty')}</h2>
          <Link href="/tickets" className="btn-primary mt-2">{t('buyTicket')}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket, i) => {
            const info = TYPE_INFO[ticket.type] ?? { label: ticket.type, color: 'bg-gray-100 text-gray-700', icon: '🎫' }
            const canEnter = ticket.status === 'PAID' && !!ticket.qrCode
            return (
              <div
                key={ticket.id}
                className={`card overflow-hidden animate-fadeInUp stagger-${Math.min(i + 1, 6)} ${ticket.isUsed || ticket.status === 'CANCELLED' ? 'opacity-60' : ''}`}
              >
                <div className="bg-dark text-white p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-white/50 mb-0.5">KazFilmFest</div>
                    <h3 className="font-display font-bold">{ticket.festival.name}</h3>
                  </div>
                  <span className={`badge ${info.color}`}>{info.icon} {info.label}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-4 text-sm text-[var(--muted)] mb-3">
                    <span className="flex items-center gap-1"><Calendar size={13}/>{formatDate(ticket.festival.startDate)}</span>
                    <span className="flex items-center gap-1"><MapPin size={13}/>{ticket.festival.city}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[var(--muted)]">{t('ticketCode')}</p>
                      <p className="font-mono text-sm font-bold">{ticket.id}</p>
                      <p className="text-lg font-bold text-brand-500 mt-1">{ticket.price.toLocaleString()} ₸</p>
                      <span className={`badge mt-2 ${STATUS_CLASS[ticket.status]}`}>{STATUS_LABEL[ticket.status]}</span>
                    </div>
                    {canEnter && (
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => setShowQr(showQr === ticket.id ? null : ticket.id)}
                          className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"
                        >
                          <QrCode size={12}/> {t('ticketQr')}
                        </button>
                        <button
                          onClick={() => download(ticket)}
                          className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"
                        >
                          <Download size={12}/> {t('ticketDownloadBtn')}
                        </button>
                      </div>
                    )}
                  </div>

                  {ticket.status === 'PENDING' && (
                    <p className="mt-3 text-xs text-[var(--muted)]">{t('ticketQrAfterPayment')}</p>
                  )}

                  {canEnter && showQr === ticket.id && (
                    <div className="mt-4 p-4 bg-white border border-[var(--border)] rounded-xl text-center animate-scale-in">
                      <img src={ticket.qrCode!} alt="QR" className="w-40 h-40 mx-auto mb-3" />
                      <p className="text-xs text-[var(--muted)]">{t('ticketShowAtEntrance')}</p>
                      <p className="font-mono text-xs font-bold mt-1">{ticket.id}</p>
                    </div>
                  )}

                  {ticket.isUsed && (
                    <p className="mt-2 text-xs text-[var(--muted)]">✓ {t('ticketUsed')}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-8 animate-fadeInUp">
        <Link href="/tickets" className="btn-primary">
          <Ticket size={16}/> {t('ticketBuyMore')}
        </Link>
      </div>
    </div>
  )
}
