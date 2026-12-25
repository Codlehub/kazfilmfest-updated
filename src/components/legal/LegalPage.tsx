// src/components/legal/LegalPage.tsx
import Link from 'next/link'
import { LEGAL, LEGAL_LINKS } from '@/lib/legal'

// Значение реквизита; незаполненное видно сразу, чтобы его не пропустить
export function Field({ value, label }: { value: string; label: string }) {
  if (value) return <>{value}</>
  return <mark className="bg-amber-100 text-amber-900 rounded px-1">[заполнить: {label}]</mark>
}

export function OperatorDetails() {
  return (
    <ul className="list-none pl-0 space-y-1">
      <li>Наименование: <Field value={LEGAL.operator} label="наименование ИП или ТОО" /></li>
      <li>БИН/ИИН: <Field value={LEGAL.bin} label="БИН или ИИН" /></li>
      <li>Адрес: <Field value={LEGAL.address} label="юридический адрес" /></li>
      <li>Email: {LEGAL.email ? <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> : <Field value="" label="email для обращений" />}</li>
      {LEGAL.phone && <li>Телефон: {LEGAL.phone}</li>}
    </ul>
  )
}

export function LegalPage({ title, current, children }: { title: string; current: string; children: React.ReactNode }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav aria-label="Правовые документы" className="flex flex-wrap gap-x-4 gap-y-1 text-sm mb-6">
        {LEGAL_LINKS.map(l => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={l.href === current ? 'page' : undefined}
            className={l.href === current ? 'font-semibold' : 'text-brand-600 underline'}
          >
            {l.title}
          </Link>
        ))}
      </nav>
      <h1 className="font-display text-3xl font-bold mb-2">{title}</h1>
      <p className="text-sm text-[var(--muted)] mb-8">Редакция от {LEGAL.updatedAt}</p>
      <article className="legal-text space-y-4 text-[15px] leading-relaxed">
        {children}
      </article>
    </div>
  )
}
