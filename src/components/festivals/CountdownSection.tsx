'use client'
// src/components/festivals/CountdownSection.tsx
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { acceptsApplications, formatDate } from '@/lib/utils'

interface Props {
  festival: {
    id: string
    slug: string
    name: string
    city: string
    startDate?: Date | null
    endDate?: Date | null
    deadline?: Date | null
  }
}

function getTimeLeft(target: Date) {
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

export function CountdownSection({ festival }: Props) {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    if (!festival.startDate) return
    const target = new Date(festival.startDate)
    setTime(getTimeLeft(target))
    const timer = setInterval(() => setTime(getTimeLeft(target)), 1000)
    return () => clearInterval(timer)
  }, [festival.startDate])

  if (!festival.startDate) return null
  const open = acceptsApplications(festival)

  return (
    <section className="bg-brand-500 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p className="text-white/70 text-sm mb-1">Следующий фестиваль</p>
          <Link href={`/festivals/${festival.slug}`} className="font-display text-2xl font-bold hover:underline">
            {festival.name}
          </Link>
          <p className="text-white/70 text-sm mt-0.5">📍 {festival.city} · {formatDate(festival.startDate)}</p>
        </div>
        <div className="flex items-center gap-3">
          {[
            { val: time.days, label: 'дней' },
            { val: time.hours, label: 'часов' },
            { val: time.minutes, label: 'минут' },
            { val: time.seconds, label: 'секунд' },
          ].map(({ val, label }, i) => (
            <div key={label} className="flex items-center gap-3">
              <div className="text-center">
                <div className="font-display text-4xl font-bold tabular-nums w-16 text-center">
                  {String(val).padStart(2, '0')}
                </div>
                <div className="text-xs text-white/60 mt-0.5">{label}</div>
              </div>
              {i < 3 && <span className="text-3xl font-bold text-white/30 -mt-4">:</span>}
            </div>
          ))}
        </div>
        <Link href={open ? `/apply?festival=${festival.slug}` : `/festivals/${festival.slug}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-brand-600 font-semibold text-sm hover:bg-brand-50 transition-colors shrink-0">
          {open ? 'Подать заявку →' : 'О фестивале →'}
        </Link>
      </div>
    </section>
  )
}
