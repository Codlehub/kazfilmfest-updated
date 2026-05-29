'use client'
import { useState } from 'react'
import { X, Send, CheckCircle } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const TIERS = [
  {
    id: 'platinum', name: 'Платиновый', price: '5 000 000 ₸', badge: '💎',
    color: 'from-slate-100 to-slate-200', border: 'border-slate-300',
    perks: [
      'Главный логотип на всех площадках фестиваля',
      'Именные показы (1–2 показа в вашем бренде)',
      'VIP-места на всех фестивалях платформы',
      'Интеграция бренда в AI-ассистент платформы',
      'Пресс-релизы и PR-поддержка',
      'Эксклюзивное партнёрство в категории',
      'Специальный ролик на церемонии открытия/закрытия',
    ],
    reach: '500 000+ контактов', events: 'Все 5 фестивалей',
    detail: 'Платиновый спонсор получает эксклюзивный статус в своей категории. Ваш логотип — единственный на главной странице платформы и на всех рекламных материалах. Включает именные показы с брендингом зала, VIP-ложу на каждом фестивале и полное PR-сопровождение.',
  },
  {
    id: 'gold', name: 'Золотой', price: '2 000 000 ₸', badge: '🥇',
    color: 'from-amber-50 to-amber-100', border: 'border-amber-200',
    perks: [
      'Логотип на сайте и всех печатных материалах',
      '10 VIP-билетов на фестивали',
      'Баннер на основных мероприятиях',
      'Интеграция в email-рассылку (50 000+ подписчиков)',
      'Упоминание в 10+ пресс-релизах',
      'Пост в соцсетях платформы (80 000+ подписчиков)',
    ],
    reach: '200 000+ контактов', events: '3 фестиваля на выбор',
    detail: 'Золотой пакет — оптимальное сочетание охвата и стоимости. Ваш бренд появляется на всех ключевых носителях, включая digital и печатные материалы. Включает личное присутствие на мероприятиях и интеграцию в коммуникации платформы.',
  },
  {
    id: 'silver', name: 'Серебряный', price: '500 000 ₸', badge: '🥈',
    color: 'from-gray-50 to-gray-100', border: 'border-gray-200',
    perks: [
      'Логотип на сайте платформы',
      '4 билета на выбранный фестиваль',
      'Упоминание в соцсетях (1 пост)',
      'Сертификат партнёра KazFilmFest',
    ],
    reach: '50 000+ контактов', events: '1 фестиваль',
    detail: 'Серебряный пакет — доступный вариант для компаний, желающих ассоциироваться с казахстанским кино. Идеально для локальных брендов и стартапов.',
  },
]

const CURRENT_SPONSORS = [
  { name: 'Halyk Bank', tier: 'Платиновый', logo: '🏦' },
  { name: 'Казахтелеком', tier: 'Золотой', logo: '📡' },
  { name: 'Air Astana', tier: 'Золотой', logo: '✈️' },
  { name: 'Beeline KZ', tier: 'Серебряный', logo: '📱' },
  { name: 'Altel', tier: 'Серебряный', logo: '📶' },
  { name: 'Freedom Finance', tier: 'Серебряный', logo: '💹' },
]

export default function SponsorsPage() {
  const { t } = useLang()
  const [selectedTier, setSelectedTier] = useState<typeof TIERS[0] | null>(null)
  const [form, setForm] = useState({ company: '', name: '', email: '', phone: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [showCustom, setShowCustom] = useState(false)

  const submit = async () => {
  if (!form.company || !form.email) {
    toast.error('Заполните название компании и email')
    return
  }
  try {
    const res = await fetch('/api/sponsor-applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        tier: selectedTier?.name || 'Индивидуальный',
      }),
    })
    if (!res.ok) throw new Error()
    setSubmitted(true)
    toast.success('Заявка отправлена! Свяжемся в течение 1 рабочего дня.')
  } catch {
    toast.error('Ошибка отправки. Попробуйте ещё раз.')
  }
}

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">Стать спонсором</h1>
        <p className="text-[var(--muted)]">Поддержите казахстанское кино и получите широкий охват аудитории</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 animate-fadeInUp stagger-1">
        {[['80 000+','подписчиков в соцсетях'],['500 000+','охват за сезон'],['5','фестивалей'],['40+','стран-участников']].map(([v,l]) => (
          <div key={l} className="card p-4 text-center">
            <p className="font-display text-xl font-bold text-brand-500">{v}</p>
            <p className="text-xs text-[var(--muted)] mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      {/* Tiers */}
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {TIERS.map((tier, i) => (
          <div key={tier.id} className={`card bg-gradient-to-br ${tier.color} border ${tier.border} p-6 animate-fadeInUp stagger-${i+2} hover:-translate-y-1 transition-transform duration-200`}>
            <div className="text-3xl mb-3">{tier.badge}</div>
            <h2 className="font-display text-xl font-bold mb-1">{tier.name}</h2>
            <div className="text-2xl font-bold text-brand-500 mb-1">{tier.price}</div>
            <p className="text-xs text-[var(--muted)] mb-4">Охват: {tier.reach} · {tier.events}</p>
            <ul className="space-y-1.5 mb-6">
              {tier.perks.map(p => (
                <li key={p} className="text-sm flex items-start gap-2">
                  <CheckCircle size={13} className="text-brand-500 mt-0.5 shrink-0"/>{p}
                </li>
              ))}
            </ul>
            <div className="space-y-2">
              <button onClick={() => setSelectedTier(tier)} className="btn-primary w-full justify-center text-sm">
                Обсудить условия
              </button>
              <button onClick={() => setSelectedTier(tier)} className="btn-outline w-full justify-center text-sm">
                Подробнее
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Current sponsors */}
      <div className="card p-6 mb-8 animate-fadeInUp">
        <h2 className="font-display text-lg font-bold mb-4">Наши партнёры</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {CURRENT_SPONSORS.map(s => (
            <div key={s.name} className="flex flex-col items-center gap-1 p-3 bg-[var(--surface)] rounded-xl hover:bg-white transition-colors cursor-pointer">
              <span className="text-2xl">{s.logo}</span>
              <p className="text-xs font-medium text-center leading-tight">{s.name}</p>
              <p className="text-xs text-[var(--muted)]">{s.tier}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Custom */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center animate-fadeInUp">
        <h2 className="font-display text-xl font-bold mb-2">Нужен индивидуальный пакет?</h2>
        <p className="text-[var(--muted)] mb-4">Свяжитесь для обсуждения специальных условий партнёрства</p>
        <button onClick={() => { setShowCustom(true); setSelectedTier(null) }} className="btn-primary">
          Написать нам
        </button>
      </div>

      {/* Tier Modal */}
      {selectedTier && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
          onClick={e => e.target === e.currentTarget && setSelectedTier(null)}>
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
              <h2 className="font-display font-bold text-lg">{selectedTier.badge} {selectedTier.name} — {selectedTier.price}</h2>
              <button onClick={() => setSelectedTier(null)} className="text-[var(--muted)] hover:text-dark"><X size={18}/></button>
            </div>
            <div className="p-5">
              <p className="text-sm text-[var(--muted)] mb-4 leading-relaxed">{selectedTier.detail}</p>
              {!submitted ? (
                <div className="space-y-3">
                  <input value={form.company} onChange={e => setForm(p=>({...p,company:e.target.value}))}
                    placeholder="Название компании *" className="input-base text-sm"/>
                  <input value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))}
                    placeholder="Контактное лицо" className="input-base text-sm"/>
                  <input value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))}
                    placeholder="Email *" type="email" className="input-base text-sm"/>
                  <input value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))}
                    placeholder="Телефон" className="input-base text-sm"/>
                  <textarea value={form.message} onChange={e => setForm(p=>({...p,message:e.target.value}))}
                    placeholder="Дополнительные пожелания..." rows={3} className="input-base text-sm resize-none"/>
                  <button onClick={submit} className="btn-primary w-full justify-center">
                    <Send size={14}/>Отправить заявку
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <CheckCircle size={40} className="mx-auto text-emerald-500 mb-3"/>
                  <p className="font-bold">Заявка отправлена!</p>
                  <p className="text-sm text-[var(--muted)] mt-1">Свяжемся с вами в течение 1 рабочего дня.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
