'use client'
import { useState } from 'react'
import Link from 'next/link'
import { QrCode, Download, Calendar, MapPin, Ticket } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const MOCK_TICKETS = [
  { id: 't1', festival: 'Astana Eco Film 2025', date: '5–10 июня 2025', city: 'Астана', type: 'STANDARD', price: 3000, qrCode: 'KFF-ECO-2025-001', isUsed: false },
  { id: 't2', festival: 'Евразия IFF 2025', date: '15–22 сентября 2025', city: 'Алматы', type: 'VIP', price: 15000, qrCode: 'KFF-EUR-2025-VIP-042', isUsed: false },
  { id: 't3', festival: 'Turan Film Festival', date: '20–26 мая 2025', city: 'Алматы', type: 'ONLINE', price: 500, qrCode: 'KFF-TUR-2025-ONL-012', isUsed: true },
]

export default function MyTicketsPage() {
  const { t } = useLang()
  const [showQr, setShowQr] = useState<string | null>(null)

  const TYPE_INFO: Record<string, { label: string; color: string; icon: string }> = {
    STANDARD: { label: t('ticketStandardLabel'),  color: 'bg-gray-100 text-gray-700',            icon: '🎫' },
    VIP:      { label: 'VIP',                     color: 'bg-amber-100 text-amber-700',           icon: '⭐' },
    PRESS:    { label: t('appTypePress'),          color: 'bg-blue-100 text-blue-700',             icon: '✍️' },
    ONLINE:   { label: t('ticketOnlineLabel'),     color: 'bg-violet-100 text-violet-700',         icon: '📡' },
    INDUSTRY: { label: t('ticketIndustryLabel'),   color: 'bg-emerald-100 text-emerald-700',       icon: '🏭' },
  }

  const download = (ticket: typeof MOCK_TICKETS[0]) => {
    toast.success(`${t('ticketDownloaded')} ${ticket.qrCode}`)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-1">{t('myTicketsTitle')}</h1>
        <p className="text-[var(--muted)] text-sm">{t('myTicketsDesc')}</p>
      </div>

      {MOCK_TICKETS.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🎫</div>
          <h2 className="font-display text-lg font-bold mb-2">{t('ticketEmpty')}</h2>
          <Link href="/tickets" className="btn-primary mt-2">{t('buyTicket')}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {MOCK_TICKETS.map((ticket, i) => {
            const info = TYPE_INFO[ticket.type] ?? { label: ticket.type, color: 'bg-gray-100 text-gray-700', icon: '🎫' }
            return (
              <div
                key={ticket.id}
                className={`card overflow-hidden animate-fadeInUp stagger-${Math.min(i + 1, 6)} ${ticket.isUsed ? 'opacity-60' : ''}`}
              >
                <div className="bg-dark text-white p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-white/50 mb-0.5">KazFilmFest</div>
                    <h3 className="font-display font-bold">{ticket.festival}</h3>
                  </div>
                  <span className={`badge ${info.color}`}>{info.icon} {info.label}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-4 text-sm text-[var(--muted)] mb-3">
                    <span className="flex items-center gap-1"><Calendar size={13}/>{ticket.date}</span>
                    <span className="flex items-center gap-1"><MapPin size={13}/>{ticket.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[var(--muted)]">{t('ticketCode')}</p>
                      <p className="font-mono text-sm font-bold">{ticket.qrCode}</p>
                      <p className="text-lg font-bold text-brand-500 mt-1">{ticket.price.toLocaleString()} ₸</p>
                    </div>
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
                  </div>

                  {showQr === ticket.id && (
                    <div className="mt-4 p-4 bg-white border border-[var(--border)] rounded-xl text-center animate-scale-in">
                      <div className="w-32 h-32 mx-auto bg-dark rounded-xl flex items-center justify-center mb-3">
                        <div className="grid grid-cols-5 gap-1">
                          {Array.from({ length: 25 }).map((_, i) => (
                            <div key={i} className={`w-4 h-4 rounded-sm ${Math.random() > 0.5 ? 'bg-white' : 'bg-dark'}`}/>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[var(--muted)]">{t('ticketShowAtEntrance')}</p>
                      <p className="font-mono text-xs font-bold mt-1">{ticket.qrCode}</p>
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
