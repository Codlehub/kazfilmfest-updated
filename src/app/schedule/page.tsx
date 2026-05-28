'use client'
import { useState } from 'react'
import { Calendar, MapPin, Clock, Film, Mic, Users, Award, Bell, BellOff } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const SCHEDULE = [
  {
    festival: 'Astana Eco Film', festivalSlug: 'astana-eco-film', color: 'bg-emerald-500',
    days: [
      { date: '5 июня 2025', day: 'Четверг', items: [
        { time: '11:00', title: 'Аккредитация участников', venue: 'Национальный музей', type: 'Организация', icon: Users },
        { time: '17:00', title: 'Торжественное открытие. Показ «Балхаш»', venue: 'Ботанический сад, Астана', type: 'Показ', icon: Film, isHighlight: true },
        { time: '20:00', title: 'Нетворкинг-вечер участников', venue: 'Фойе Нац. музея', type: 'Нетворкинг', icon: Users },
      ]},
      { date: '7 июня 2025', day: 'Суббота', items: [
        { time: '12:00', title: 'Мастер-класс: Документальное кино и природа', venue: 'Онлайн + Нац. музей', type: 'Мастер-класс', icon: Mic },
        { time: '16:00', title: 'Показ казахстанских эко-короткометражек', venue: 'Площадь Независимости', type: 'Показ', icon: Film },
      ]},
      { date: '10 июня 2025', day: 'Вторник', items: [
        { time: '19:00', title: 'Церемония закрытия и вручение наград', venue: 'Ботанический сад', type: 'Церемония', icon: Award, isHighlight: true },
      ]},
    ]
  },
  {
    festival: 'Евразия IFF', festivalSlug: 'eurasia-iff', color: 'bg-brand-500',
    days: [
      { date: '15 сентября 2025', day: 'Понедельник', items: [
        { time: '10:00', title: 'Регистрация и аккредитация', venue: 'Отель Almaty', type: 'Организация', icon: Users },
        { time: '18:00', title: 'Красная дорожка + Церемония открытия', venue: 'Кинотеатр Арман', type: 'Церемония', icon: Award, isHighlight: true },
        { time: '21:00', title: 'Показ фильма-открытия', venue: 'Кинотеатр Арман', type: 'Показ', icon: Film },
      ]},
      { date: '16 сентября 2025', day: 'Вторник', items: [
        { time: '10:00', title: 'Конкурс: Балканская волна', venue: 'Кинотеатр Цезарь', type: 'Показ', icon: Film },
        { time: '14:00', title: 'Мастер-класс: Кино и национальная идентичность', venue: 'Конференц-зал', type: 'Мастер-класс', icon: Mic },
        { time: '17:30', title: 'Конкурс: Казахстанское кино', venue: 'Кинотеатр Арман', type: 'Показ', icon: Film },
      ]},
      { date: '22 сентября 2025', day: 'Понедельник', items: [
        { time: '15:00', title: 'Питчинг финалистов', venue: 'Almaty Tower', type: 'Питчинг', icon: Mic, isHighlight: true },
        { time: '19:00', title: 'Церемония закрытия — вручение наград', venue: 'Кинотеатр Арман', type: 'Церемония', icon: Award, isHighlight: true },
      ]},
    ]
  },
  {
    festival: 'Astana IFF', festivalSlug: 'astana-iff', color: 'bg-indigo-500',
    days: [
      { date: '5 октября 2025', day: 'Воскресенье', items: [
        { time: '09:00', title: 'Форум продюсеров — регистрация', venue: 'Назарбаев Центр', type: 'Организация', icon: Users },
        { time: '11:00', title: 'Открытие: Питчинг казахстанских проектов', venue: 'Astana Hub', type: 'Питчинг', icon: Mic, isHighlight: true },
        { time: '19:00', title: 'Гала-открытие', venue: 'ЦКЗ Казахстан', type: 'Церемония', icon: Award, isHighlight: true },
      ]},
      { date: '7 октября 2025', day: 'Вторник', items: [
        { time: '10:00', title: 'Central Asia Co-Production Market', venue: 'Astana Hub, зал A', type: 'Питчинг', icon: Mic },
        { time: '14:00', title: 'Онлайн-трансляция: Конкурсная программа', venue: 'YouTube KazFilmFest', type: 'Показ', icon: Film },
      ]},
    ]
  },
]

const TYPE_COLORS: Record<string, string> = {
  'Показ': 'bg-blue-100 text-blue-700',
  'Церемония': 'bg-amber-100 text-amber-700',
  'Мастер-класс': 'bg-emerald-100 text-emerald-700',
  'Питчинг': 'bg-violet-100 text-violet-700',
  'Дискуссия': 'bg-rose-100 text-rose-700',
  'Нетворкинг': 'bg-cyan-100 text-cyan-700',
  'Организация': 'bg-gray-100 text-gray-600',
}

export default function SchedulePage() {
  const { t } = useLang()
  const [active, setActive] = useState<string>('all')
  const [saved, setSaved] = useState<Set<string>>(new Set())

  const filtered = active === 'all' ? SCHEDULE : SCHEDULE.filter(s => s.festivalSlug === active)

  const toggleSave = (key: string, title: string) => {
    setSaved(prev => {
      const s = new Set(prev)
      if (s.has(key)) { s.delete(key); toast('Удалено из календаря') }
      else { s.add(key); toast.success(`«${title}» добавлено в ваш календарь`) }
      return s
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">{t('scheduleTitle')}</h1>
        <p className="text-[var(--muted)]">{t('scheduleDesc')}</p>
      </div>

      <div className="flex gap-2 flex-wrap mb-8 animate-fadeInUp stagger-1">
        {[{ slug: 'all', name: 'Все фестивали' }, ...SCHEDULE.map(s => ({ slug: s.festivalSlug, name: s.festival }))].map(f => (
          <button key={f.slug} onClick={() => setActive(f.slug)}
            className={`tab-item ${active === f.slug ? 'active' : ''}`}>{f.name}</button>
        ))}
      </div>

      {filtered.map((fest, fi) => (
        <div key={fest.festivalSlug} className={`mb-10 animate-fadeInUp stagger-${Math.min(fi+2,6)}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-3 h-3 rounded-full ${fest.color}`} />
            <h2 className="font-display text-xl font-bold">{fest.festival}</h2>
          </div>
          {fest.days.map(day => (
            <div key={day.date} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Calendar size={14} className="text-[var(--muted)]" />
                <span className="text-sm font-semibold">{day.date}</span>
                <span className="text-xs text-[var(--muted)]">{day.day}</span>
              </div>
              <div className="space-y-2 ml-4 border-l-2 border-[var(--border)] pl-4">
                {day.items.map((item, ii) => {
                  const Icon = item.icon
                  const key = `${fest.festivalSlug}-${day.date}-${ii}`
                  return (
                    <div key={ii} className={`card p-4 ${item.isHighlight ? 'border-brand-200 bg-brand-50/30' : ''}`}>
                      <div className="flex items-start gap-3">
                        <div className="flex items-center gap-1 min-w-[52px]">
                          <Clock size={11} className="text-[var(--muted)]" />
                          <span className="text-xs font-mono font-semibold">{item.time}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-medium text-sm leading-snug">{item.title}</h3>
                            {item.isHighlight && <span className="badge bg-brand-100 text-brand-700 shrink-0">★</span>}
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-[var(--muted)]"><MapPin size={10}/>{item.venue}</span>
                            <span className={`badge text-xs ${TYPE_COLORS[item.type] || 'bg-gray-100 text-gray-600'}`}>
                              <Icon size={9} className="mr-1"/>{item.type}
                            </span>
                          </div>
                          <button onClick={() => toggleSave(key, item.title)}
                            className={`mt-2 flex items-center gap-1 text-xs transition-all active:scale-95 ${saved.has(key) ? 'text-emerald-600 font-medium' : 'text-brand-500 hover:underline'}`}>
                            {saved.has(key) ? <><BellOff size={11}/>Удалить из календаря</> : <><Bell size={11}/>Добавить в календарь</>}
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
        <ShareButtons title="Расписание кинофестивалей Казахстана — KazFilmFest" />
      </div>
    </div>
  )
}
