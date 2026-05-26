// src/app/sponsors/page.tsx
import Link from 'next/link'

export const metadata = { title: 'Спонсорам — KazFilmFest' }

const TIERS = [
  {
    name: 'Платиновый', price: '5 000 000 ₸', color: 'from-slate-100 to-slate-200', badge: '💎',
    perks: ['Главный логотип на всех площадках', 'Именные показы', 'VIP-места на всех фестивалях', 'Интеграция в AI-ассистента', 'Пресс-релизы и PR'],
  },
  {
    name: 'Золотой', price: '2 000 000 ₸', color: 'from-amber-50 to-amber-100', badge: '🥇',
    perks: ['Логотип на сайте и материалах', '10 VIP-билетов', 'Баннер на мероприятиях', 'Интеграция в рассылку'],
  },
  {
    name: 'Серебряный', price: '500 000 ₸', color: 'from-gray-50 to-gray-100', badge: '🥈',
    perks: ['Логотип на сайте', '4 билета', 'Упоминание в соцсетях'],
  },
]

export default function SponsorsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-2">Стать спонсором</h1>
        <p className="text-[var(--muted)]">Поддержите казахстанское кино и получите широкий охват аудитории</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {TIERS.map(tier => (
          <div key={tier.name} className={`card bg-gradient-to-br ${tier.color} p-6`}>
            <div className="text-3xl mb-3">{tier.badge}</div>
            <h2 className="font-display text-xl font-bold mb-1">{tier.name}</h2>
            <div className="text-2xl font-bold text-brand-500 mb-4">{tier.price}</div>
            <ul className="space-y-2 mb-6">
              {tier.perks.map(p => (
                <li key={p} className="text-sm flex items-start gap-2">
                  <span className="text-brand-500 mt-0.5">✓</span>{p}
                </li>
              ))}
            </ul>
            <Link href="/apply?type=sponsor" className="btn-primary w-full justify-center text-sm">
              Обсудить условия
            </Link>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-[var(--border)] rounded-2xl p-6 text-center">
        <h2 className="font-display text-xl font-bold mb-2">Нужен индивидуальный пакет?</h2>
        <p className="text-[var(--muted)] mb-4">Свяжитесь с нами для обсуждения специальных условий партнёрства</p>
        <a href="mailto:sponsors@kazfilmfest.kz" className="btn-primary">sponsors@kazfilmfest.kz</a>
      </div>
    </div>
  )
}
