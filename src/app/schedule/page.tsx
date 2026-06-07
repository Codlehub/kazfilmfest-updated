'use client'
import { useState } from 'react'
import { Calendar, MapPin, Clock, Film, Mic, Users, Award, Bell, BellOff } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const TYPE_COLORS: Record<string, string> = {
  screening:    'bg-blue-100 text-blue-700',
  ceremony:     'bg-amber-100 text-amber-700',
  masterclass:  'bg-emerald-100 text-emerald-700',
  pitching:     'bg-violet-100 text-violet-700',
  discussion:   'bg-rose-100 text-rose-700',
  networking:   'bg-cyan-100 text-cyan-700',
  organization: 'bg-gray-100 text-gray-600',
}

// Данные расписания с ключами для перевода
const SCHEDULE_DATA = [
  {
    festivalKey: 'schedFest1', festivalSlug: 'astana-eco-film', color: 'bg-emerald-500',
    days: [
      { dateKey: 'schedDate1', dayKey: 'schedThursday', items: [
        { time: '11:00', titleKey: 'schedItem1_1', venueKey: 'schedVenue1_1', typeKey: 'organization', icon: Users },
        { time: '17:00', titleKey: 'schedItem1_2', venueKey: 'schedVenue1_2', typeKey: 'screening',    icon: Film, isHighlight: true },
        { time: '20:00', titleKey: 'schedItem1_3', venueKey: 'schedVenue1_3', typeKey: 'networking',   icon: Users },
      ]},
      { dateKey: 'schedDate2', dayKey: 'schedSaturday', items: [
        { time: '12:00', titleKey: 'schedItem2_1', venueKey: 'schedVenue2_1', typeKey: 'masterclass', icon: Mic },
        { time: '16:00', titleKey: 'schedItem2_2', venueKey: 'schedVenue2_2', typeKey: 'screening',   icon: Film },
      ]},
      { dateKey: 'schedDate3', dayKey: 'schedTuesday', items: [
        { time: '19:00', titleKey: 'schedItem3_1', venueKey: 'schedVenue3_1', typeKey: 'ceremony', icon: Award, isHighlight: true },
      ]},
    ]
  },
  {
    festivalKey: 'schedFest2', festivalSlug: 'eurasia-iff', color: 'bg-brand-500',
    days: [
      { dateKey: 'schedDate4', dayKey: 'schedMonday', items: [
        { time: '10:00', titleKey: 'schedItem4_1', venueKey: 'schedVenue4_1', typeKey: 'organization', icon: Users },
        { time: '18:00', titleKey: 'schedItem4_2', venueKey: 'schedVenue4_2', typeKey: 'ceremony',     icon: Award, isHighlight: true },
        { time: '21:00', titleKey: 'schedItem4_3', venueKey: 'schedVenue4_3', typeKey: 'screening',    icon: Film },
      ]},
      { dateKey: 'schedDate5', dayKey: 'schedTuesday', items: [
        { time: '10:00', titleKey: 'schedItem5_1', venueKey: 'schedVenue5_1', typeKey: 'screening',   icon: Film },
        { time: '14:00', titleKey: 'schedItem5_2', venueKey: 'schedVenue5_2', typeKey: 'masterclass', icon: Mic },
        { time: '17:30', titleKey: 'schedItem5_3', venueKey: 'schedVenue5_3', typeKey: 'screening',   icon: Film },
      ]},
      { dateKey: 'schedDate6', dayKey: 'schedMonday', items: [
        { time: '15:00', titleKey: 'schedItem6_1', venueKey: 'schedVenue6_1', typeKey: 'pitching', icon: Mic, isHighlight: true },
        { time: '19:00', titleKey: 'schedItem6_2', venueKey: 'schedVenue6_2', typeKey: 'ceremony', icon: Award, isHighlight: true },
      ]},
    ]
  },
  {
    festivalKey: 'schedFest3', festivalSlug: 'astana-iff', color: 'bg-indigo-500',
    days: [
      { dateKey: 'schedDate7', dayKey: 'schedSunday', items: [
        { time: '09:00', titleKey: 'schedItem7_1', venueKey: 'schedVenue7_1', typeKey: 'organization', icon: Users },
        { time: '11:00', titleKey: 'schedItem7_2', venueKey: 'schedVenue7_2', typeKey: 'pitching',     icon: Mic, isHighlight: true },
        { time: '19:00', titleKey: 'schedItem7_3', venueKey: 'schedVenue7_3', typeKey: 'ceremony',     icon: Award, isHighlight: true },
      ]},
      { dateKey: 'schedDate8', dayKey: 'schedTuesday', items: [
        { time: '10:00', titleKey: 'schedItem8_1', venueKey: 'schedVenue8_1', typeKey: 'pitching',  icon: Mic },
        { time: '14:00', titleKey: 'schedItem8_2', venueKey: 'schedVenue8_2', typeKey: 'screening', icon: Film },
      ]},
    ]
  },
]

export default function SchedulePage() {
  const { t } = useLang()
  const [active, setActive] = useState<string>('all')
  const [saved, setSaved] = useState<Set<string>>(new Set())

  const filtered = active === 'all'
    ? SCHEDULE_DATA
    : SCHEDULE_DATA.filter(s => s.festivalSlug === active)

  const toggleSave = (key: string, title: string) => {
    setSaved(prev => {
      const s = new Set(prev)
      if (s.has(key)) { s.delete(key); toast(t('schedRemovedFromCalendar')) }
      else { s.add(key); toast.success(`«${title}» ${t('schedAddedToCalendar')}`) }
      return s
    })
  }

  const tabs = [
    { slug: 'all', name: t('schedAllFestivals') },
    ...SCHEDULE_DATA.map(s => ({ slug: s.festivalSlug, name: t(s.festivalKey as any) }))
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">{t('scheduleTitle')}</h1>
        <p className="text-[var(--muted)]">{t('scheduleDesc')}</p>
      </div>

      <div className="flex gap-2 flex-wrap mb-8 animate-fadeInUp stagger-1">
        {tabs.map(f => (
          <button key={f.slug} onClick={() => setActive(f.slug)}
            className={`tab-item ${active === f.slug ? 'active' : ''}`}>
            {f.name}
          </button>
        ))}
      </div>

      {filtered.map((fest, fi) => (
        <div key={fest.festivalSlug} className={`mb-10 animate-fadeInUp stagger-${Math.min(fi + 2, 6)}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-3 h-3 rounded-full ${fest.color}`}/>
            <h2 className="font-display text-xl font-bold">{t(fest.festivalKey as any)}</h2>
          </div>
          {fest.days.map(day => (
            <div key={day.dateKey} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Calendar size={14} className="text-[var(--muted)]"/>
                <span className="text-sm font-semibold">{t(day.dateKey as any)}</span>
                <span className="text-xs text-[var(--muted)]">{t(day.dayKey as any)}</span>
              </div>
              <div className="space-y-2 ml-4 border-l-2 border-[var(--border)] pl-4">
                {day.items.map((item, ii) => {
                  const Icon = item.icon
                  const key = `${fest.festivalSlug}-${day.dateKey}-${ii}`
                  const title = t(item.titleKey as any)
                  const typeLabel = t((`schedType_${item.typeKey}`) as any)
                  return (
                    <div key={ii} className={`card p-4 ${item.isHighlight ? 'border-brand-200 bg-brand-50/30' : ''}`}>
                      <div className="flex items-start gap-3">
                        <div className="flex items-center gap-1 min-w-[52px]">
                          <Clock size={11} className="text-[var(--muted)]"/>
                          <span className="text-xs font-mono font-semibold">{item.time}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-medium text-sm leading-snug">{title}</h3>
                            {item.isHighlight && <span className="badge bg-brand-100 text-brand-700 shrink-0">★</span>}
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                              <MapPin size={10}/>{t(item.venueKey as any)}
                            </span>
                            <span className={`badge text-xs ${TYPE_COLORS[item.typeKey] || 'bg-gray-100 text-gray-600'}`}>
                              <Icon size={9} className="mr-1"/>{typeLabel}
                            </span>
                          </div>
                          <button
                            onClick={() => toggleSave(key, title)}
                            className={`mt-2 flex items-center gap-1 text-xs transition-all active:scale-95 ${saved.has(key) ? 'text-emerald-600 font-medium' : 'text-brand-500 hover:underline'}`}
                          >
                            {saved.has(key)
                              ? <><BellOff size={11}/>{t('schedRemove')}</>
                              : <><Bell size={11}/>{t('schedAdd')}</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ))}

      <div className="mt-6 pt-6 border-t border-[var(--border)]">
        <ShareButtons title={t('schedShareTitle')} />
      </div>
    </div>
  )
}
