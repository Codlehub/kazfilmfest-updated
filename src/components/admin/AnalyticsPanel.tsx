'use client'
// src/components/admin/AnalyticsPanel.tsx
import { useState } from 'react'
import { ExternalLink } from 'lucide-react'

// Цвет столбцов: brand-500 проходит проверку контраста и на белой, и на тёмной карточке
const BAR = '#D85A30'

const VERCEL_ANALYTICS_URL = 'https://vercel.com/codlehub-s-projects/kazfilmfest-updated/analytics'

const FUNNEL_LABELS: Record<string, string> = {
  registered: 'Зарегистрировались',
  applied: 'Подали заявку',
  bookedTicket: 'Забронировали билет',
}
const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'Ожидает',   cls: 'status-pending' },
  REVIEWING: { label: 'Проверка',  cls: 'status-review' },
  APPROVED:  { label: 'Одобрена',  cls: 'status-approved' },
  REJECTED:  { label: 'Отклонена', cls: 'status-rejected' },
}
const TYPE_LABELS: Record<string, string> = {
  DIRECTOR: 'Режиссёр', TEAM: 'Команда', AUDIENCE: 'Зритель', ONLINE: 'Онлайн',
  PRESS: 'Пресса', SPONSOR: 'Спонсор', CREATOR: 'Автор',
}

type Point = { day: string; count: number }
type Row = { key: string; count: number }

const shortDate = (day: string) => new Date(day + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
const percent = (part: number, whole: number) => whole ? `${Math.round((part / whole) * 100)}%` : '—'

// Столбики по дням: одна серия, поэтому без легенды — её называет заголовок
function DailyBars({ title, data }: { title: string; data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const total = data.reduce((s, p) => s + p.count, 0)
  const max = Math.max(1, ...data.map(p => p.count))
  const active = hover !== null ? data[hover] : null

  return (
    <div className="card p-4">
      <div className="flex items-baseline justify-between mb-3">
        <h4 className="text-sm font-semibold">{title}</h4>
        <span className="text-sm text-[var(--muted)]">
          {active ? <>{shortDate(active.day)}: <b className="text-[var(--text)]">{active.count}</b></> : <>за 30 дней: <b className="text-[var(--text)]">{total}</b></>}
        </span>
      </div>
      <div
        className="relative h-24 flex items-end gap-[2px] border-b border-[var(--border)]"
        role="img"
        aria-label={`${title}: ${total} за 30 дней, максимум ${max} в день`}
        onMouseLeave={() => setHover(null)}
      >
        <span className="absolute -top-1 left-0 text-[10px] text-[var(--muted)] leading-none">{max}</span>
        {data.map((p, i) => (
          // Зона наведения — вся высота столбца, а не только закрашенная часть
          <div key={p.day} className="flex-1 h-full flex items-end cursor-default" onMouseEnter={() => setHover(i)}>
            <div
              className="w-full rounded-t-[4px]"
              style={{
                height: p.count ? `${Math.max(4, (p.count / max) * 100)}%` : 0,
                background: BAR,
                opacity: hover === null || hover === i ? 1 : 0.45,
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-[var(--muted)] mt-1">
        <span>{shortDate(data[0].day)}</span>
        <span>{shortDate(data[data.length - 1].day)}</span>
      </div>
    </div>
  )
}

// Горизонтальные полосы с подписями значений прямо у полос
function RankBars({ title, rows, labels, base }: { title: string; rows: Row[]; labels?: Record<string, string>; base?: number }) {
  const max = Math.max(1, ...rows.map(r => r.count))
  return (
    <div className="card p-4">
      <h4 className="text-sm font-semibold mb-3">{title}</h4>
      {rows.length === 0 && <p className="text-sm text-[var(--muted)]">Пока нет данных</p>}
      <div className="space-y-2.5">
        {rows.map(r => (
          <div key={r.key}>
            <div className="flex justify-between text-xs mb-1">
              <span className="truncate pr-2">{labels?.[r.key] ?? r.key}</span>
              <span className="text-[var(--muted)] shrink-0">
                <b className="text-[var(--text)]">{r.count}</b>{base !== undefined && <> · {percent(r.count, base)}</>}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--surface)]">
              <div className="h-2 rounded-full" style={{ width: `${(r.count / max) * 100}%`, background: BAR }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AnalyticsPanel({ analytics }: { analytics: any }) {
  if (!analytics) return null
  const { daily, funnel, applicationsByStatus, applicationsByType, topFestivals, tickets } = analytics
  const ticketsBooked = tickets.pending + tickets.paid + tickets.cancelled

  return (
    <section className="space-y-4 mb-8" aria-labelledby="analytics-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="analytics-title" className="font-display font-bold text-lg">Аналитика</h3>
        <a href={VERCEL_ANALYTICS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-brand-600 underline">
          Посещаемость и источники в Vercel <ExternalLink size={13} aria-hidden />
        </a>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <DailyBars title="Регистрации" data={daily.users} />
        <DailyBars title="Заявки" data={daily.applications} />
        <DailyBars title="Брони билетов" data={daily.tickets} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <RankBars title="Воронка пользователей" rows={funnel} labels={FUNNEL_LABELS} base={funnel[0]?.count ?? 0} />
        <div className="card p-4">
          <h4 className="text-sm font-semibold mb-3">Билеты</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><div className="font-display text-2xl font-bold">{ticketsBooked}</div><div className="text-xs text-[var(--muted)]">Броней всего</div></div>
            <div><div className="font-display text-2xl font-bold">{tickets.paid}</div><div className="text-xs text-[var(--muted)]">Оплачено · {percent(tickets.paid, ticketsBooked)}</div></div>
            <div><div className="font-display text-2xl font-bold">{tickets.pending}</div><div className="text-xs text-[var(--muted)]">Ждут оплаты</div></div>
            <div><div className="font-display text-2xl font-bold">{tickets.revenue.toLocaleString('ru-RU')} ₸</div><div className="text-xs text-[var(--muted)]">Выручка по оплаченным</div></div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-4">
          <h4 className="text-sm font-semibold mb-3">Заявки по статусам</h4>
          <ul className="space-y-2">
            {applicationsByStatus.map((r: Row) => (
              <li key={r.key} className="flex items-center justify-between text-sm">
                <span className={STATUS_LABELS[r.key]?.cls}>{STATUS_LABELS[r.key]?.label ?? r.key}</span>
                <b>{r.count}</b>
              </li>
            ))}
          </ul>
        </div>
        <RankBars title="Заявки по типу участия" rows={applicationsByType} labels={TYPE_LABELS} />
        <RankBars title="Фестивали с наибольшим числом заявок" rows={topFestivals} />
      </div>

      <details className="card p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Таблица по дням</summary>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[var(--muted)] border-b border-[var(--border)]">
                <th className="py-1.5 pr-4">День</th><th className="py-1.5 pr-4">Регистрации</th><th className="py-1.5 pr-4">Заявки</th><th className="py-1.5">Брони</th>
              </tr>
            </thead>
            <tbody>
              {daily.users.map((p: Point, i: number) => (
                <tr key={p.day} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-1.5 pr-4">{shortDate(p.day)}</td>
                  <td className="py-1.5 pr-4">{p.count}</td>
                  <td className="py-1.5 pr-4">{daily.applications[i].count}</td>
                  <td className="py-1.5">{daily.tickets[i].count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
