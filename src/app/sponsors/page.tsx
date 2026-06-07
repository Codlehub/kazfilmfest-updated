'use client'
import { useState } from 'react'
import { X, Send, CheckCircle } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

export default function SponsorsPage() {
  const { t } = useLang()

  const TIERS = [
    {
      id: 'platinum', badge: '💎',
      name: t('sponsorPlatinumName'),
      price: t('sponsorPlatinumPrice'),
      color: 'from-slate-100 to-slate-200', border: 'border-slate-300',
      perks: [
        t('sponsorPlatinumPerk1'), t('sponsorPlatinumPerk2'), t('sponsorPlatinumPerk3'),
        t('sponsorPlatinumPerk4'), t('sponsorPlatinumPerk5'), t('sponsorPlatinumPerk6'),
        t('sponsorPlatinumPerk7'),
      ],
      reach: t('sponsorPlatinumReach'),
      events: t('sponsorPlatinumEvents'),
      detail: t('sponsorPlatinumDetail'),
    },
    {
      id: 'gold', badge: '🥇',
      name: t('sponsorGoldName'),
      price: t('sponsorGoldPrice'),
      color: 'from-amber-50 to-amber-100', border: 'border-amber-200',
      perks: [
        t('sponsorGoldPerk1'), t('sponsorGoldPerk2'), t('sponsorGoldPerk3'),
        t('sponsorGoldPerk4'), t('sponsorGoldPerk5'), t('sponsorGoldPerk6'),
      ],
      reach: t('sponsorGoldReach'),
      events: t('sponsorGoldEvents'),
      detail: t('sponsorGoldDetail'),
    },
    {
      id: 'silver', badge: '🥈',
      name: t('sponsorSilverName'),
      price: t('sponsorSilverPrice'),
      color: 'from-gray-50 to-gray-100', border: 'border-gray-200',
      perks: [
        t('sponsorSilverPerk1'), t('sponsorSilverPerk2'),
        t('sponsorSilverPerk3'), t('sponsorSilverPerk4'),
      ],
      reach: t('sponsorSilverReach'),
      events: t('sponsorSilverEvents'),
      detail: t('sponsorSilverDetail'),
    },
  ]

  const CURRENT_SPONSORS = [
    { name: 'Halyk Bank',       tier: t('sponsorPlatinumName'), logo: '🏦' },
    { name: 'Казахтелеком',     tier: t('sponsorGoldName'),     logo: '📡' },
    { name: 'Air Astana',       tier: t('sponsorGoldName'),     logo: '✈️' },
    { name: 'Beeline KZ',       tier: t('sponsorSilverName'),   logo: '📱' },
    { name: 'Altel',            tier: t('sponsorSilverName'),   logo: '📶' },
    { name: 'Freedom Finance',  tier: t('sponsorSilverName'),   logo: '💹' },
  ]

  const STATS: [string, string][] = [
    ['80 000+', t('sponsorStat1')],
    ['500 000+', t('sponsorStat2')],
    ['5', t('sponsorStat3')],
    ['40+', t('sponsorStat4')],
  ]

  const [selectedTier, setSelectedTier] = useState<typeof TIERS[0] | null>(null)
  const [form, setForm] = useState({ company: '', name: '', email: '', phone: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [showCustom, setShowCustom] = useState(false)

  const submit = async () => {
    if (!form.company || !form.email) {
      toast.error(t('sponsorFormRequired'))
      return
    }
    try {
      const res = await fetch('/api/sponsor-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tier: selectedTier?.name || t('sponsorCustomLabel'),
        }),
      })
      if (!res.ok) throw new Error()
      setSubmitted(true)
      toast.success(t('sponsorSubmitSuccess'))
    } catch {
      toast.error(t('sponsorSubmitError'))
    }
  }

  const openModal = (tier: typeof TIERS[0]) => {
    setSubmitted(false)
    setForm({ company: '', name: '', email: '', phone: '', message: '' })
    setSelectedTier(tier)
  }

  const openCustom = () => {
    setSubmitted(false)
    setForm({ company: '', name: '', email: '', phone: '', message: '' })
    setShowCustom(true)
    setSelectedTier(null)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      {/* Header */}
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">{t('sponsorsPageTitle')}</h1>
        <p className="text-[var(--muted)]">{t('sponsorsPageDesc')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 animate-fadeInUp stagger-1">
        {STATS.map(([v, l]) => (
          <div key={l} className="card p-4 text-center">
            <p className="font-display text-xl font-bold text-brand-500">{v}</p>
            <p className="text-xs text-[var(--muted)] mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      {/* Tiers */}
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {TIERS.map((tier, i) => (
          <div
            key={tier.id}
            className={`card bg-gradient-to-br ${tier.color} border ${tier.border} p-6 animate-fadeInUp stagger-${i+2} hover:-translate-y-1 transition-transform duration-200`}
          >
            <div className="text-3xl mb-3">{tier.badge}</div>
            <h2 className="font-display text-xl font-bold mb-1">{tier.name}</h2>
            <div className="text-2xl font-bold text-brand-500 mb-1">{tier.price}</div>
            <p className="text-xs text-[var(--muted)] mb-4">
              {t('sponsorReachLabel')}: {tier.reach} · {tier.events}
            </p>
            <ul className="space-y-1.5 mb-6">
              {tier.perks.map(p => (
                <li key={p} className="text-sm flex items-start gap-2">
                  <CheckCircle size={13} className="text-brand-500 mt-0.5 shrink-0"/>{p}
                </li>
              ))}
            </ul>
            <div className="space-y-2">
              <button onClick={() => openModal(tier)} className="btn-primary w-full justify-center text-sm">
                {t('sponsorContact')}
              </button>
              <button onClick={() => openModal(tier)} className="btn-outline w-full justify-center text-sm">
                {t('details')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Current sponsors */}
      <div className="card p-6 mb-8 animate-fadeInUp">
        <h2 className="font-display text-lg font-bold mb-4">{t('sponsorPartnersTitle')}</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {CURRENT_SPONSORS.map(s => (
            <div
              key={s.name}
              className="flex flex-col items-center gap-1 p-3 bg-[var(--surface)] rounded-xl hover:bg-white transition-colors cursor-pointer"
            >
              <span className="text-2xl">{s.logo}</span>
              <p className="text-xs font-medium text-center leading-tight">{s.name}</p>
              <p className="text-xs text-[var(--muted)]">{s.tier}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Custom package */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center animate-fadeInUp">
        <h2 className="font-display text-xl font-bold mb-2">{t('sponsorCustomTitle')}</h2>
        <p className="text-[var(--muted)] mb-4">{t('sponsorCustomDesc')}</p>
        <button onClick={openCustom} className="btn-primary">
          {t('sponsorCustomBtn')}
        </button>
      </div>

      {/* Tier / Custom Modal */}
      {(selectedTier || showCustom) && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
          onClick={e => { if (e.target === e.currentTarget) { setSelectedTier(null); setShowCustom(false) } }}
        >
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
              <h2 className="font-display font-bold text-lg">
                {selectedTier
                  ? `${selectedTier.badge} ${selectedTier.name} — ${selectedTier.price}`
                  : t('sponsorCustomLabel')}
              </h2>
              <button
                onClick={() => { setSelectedTier(null); setShowCustom(false) }}
                className="text-[var(--muted)] hover:text-dark"
              >
                <X size={18}/>
              </button>
            </div>
            <div className="p-5">
              {selectedTier && (
                <p className="text-sm text-[var(--muted)] mb-4 leading-relaxed">{selectedTier.detail}</p>
              )}
              {!submitted ? (
                <div className="space-y-3">
                  <input
                    value={form.company}
                    onChange={e => setForm(p => ({ ...p, company: e.target.value }))}
                    placeholder={t('sponsorFieldCompany')}
                    className="input-base text-sm"
                  />
                  <input
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder={t('sponsorFieldContact')}
                    className="input-base text-sm"
                  />
                  <input
                    value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder={t('sponsorFieldEmail')}
                    type="email"
                    className="input-base text-sm"
                  />
                  <input
                    value={form.phone}
                    onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder={t('sponsorFieldPhone')}
                    className="input-base text-sm"
                  />
                  <textarea
                    value={form.message}
                    onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder={t('sponsorFieldMessage')}
                    rows={3}
                    className="input-base text-sm resize-none"
                  />
                  <button onClick={submit} className="btn-primary w-full justify-center">
                    <Send size={14}/>{t('sponsorSubmitBtn')}
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <CheckCircle size={40} className="mx-auto text-emerald-500 mb-3"/>
                  <p className="font-bold">{t('sponsorSubmittedTitle')}</p>
                  <p className="text-sm text-[var(--muted)] mt-1">{t('sponsorSubmittedDesc')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
