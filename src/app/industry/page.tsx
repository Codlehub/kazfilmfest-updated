'use client'
import { useState } from 'react'
import { Calendar, MapPin, Globe, X, Send, ChevronDown, ChevronUp } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { ShareButtons } from '@/components/ui/ShareButtons'
import toast from 'react-hot-toast'

const EVENTS = [
  {
    id: 'e1', type: 'Питчинг', icon: '💼',
    title: 'Казахстанский питчинг 2025 — документальное кино',
    shortDesc: 'Конкурс проектов документальных фильмов. Призовой фонд 15 миллионов тенге.',
    fullDesc: `Ежегодный конкурс кинопроектов, направленных на развитие документального кино Казахстана.

**Что включает:**
— Финансирование победителей до 15 000 000 ₸
— Менторство от ведущих казахстанских и международных режиссёров
— Участие в программе продвижения на международных фестивалях
— Доступ к продакшн-сервисам партнёров фестиваля

**Требования к проектам:**
— Стадия: разработка или в процессе съёмок
— Хронометраж: от 40 минут
— Не менее 50% казахстанского участия в продакшне

**Дедлайн подачи заявок:** 1 июня 2025`,
    date: '20 июня 2025', location: 'Алматы, Кинопарк', isOnline: false,
    deadline: '1 июня 2025', fee: 'Бесплатно', spots: 20, applied: 14,
  },
  {
    id: 'e2', type: 'Воркшоп', icon: '✏️',
    title: 'Мастер-класс: Монтаж документального кино',
    shortDesc: 'Трёхдневный интенсив с ведущим монтажёром Средней Азии.',
    fullDesc: `Практический трёхдневный интенсив для монтажёров и режиссёров документального кино.

**Программа:**
— День 1: Структура и ритм документального монтажа
— День 2: Работа с архивным материалом и интервью
— День 3: Индивидуальный разбор проектов участников

**Преподаватель:** Арман Сейтжанов — монтажёр фильмов «Тюльпан», «Айка» (Kaplan Film)

**Что нужно взять:** Ноутбук с DaVinci Resolve или Premiere Pro, материалы вашего проекта

**Количество мест:** 15 (приоритет — проектам в стадии постпродакшна)`,
    date: '5–7 июля 2025', location: 'Астана, Назарбаев Университет', isOnline: true,
    deadline: '20 июня 2025', fee: '15 000 ₸', spots: 15, applied: 9,
  },
  {
    id: 'e3', type: 'Питчинг', icon: '🤝',
    title: 'Central Asia Co-Production Market',
    shortDesc: 'Международный рынок копродукции. 20 отобранных проектов, 50+ продюсеров из 15 стран.',
    fullDesc: `Ежегодный международный форум копродукции в рамках Astana IFF.

**Формат:**
— Трёхдневные встречи 1-на-1 между продюсерами и проектами
— Открытые питч-сессии перед международным жюри
— Специальные призы от партнёров (Wild Bunch, TRT Co-Production Award)

**Страны-участники 2025:** Казахстан, Германия, Франция, Южная Корея, Иран, Китай, Турция и другие

**Призы:** Wild Bunch Distribution Prize — €10 000, TRT Co-Production Award — €15 000

**Дедлайн:** 15 августа 2025`,
    date: '7–9 октября 2025', location: 'Астана, в рамках Astana IFF', isOnline: false,
    deadline: '15 августа 2025', fee: 'Бесплатно для участников IFF', spots: 20, applied: 8,
  },
  {
    id: 'e4', type: 'Мастер-класс', icon: '🎓',
    title: 'Скрипт-лаб: Написание сценария для фестивалей',
    shortDesc: 'Пятидневная программа для сценаристов с опытными консультантами.',
    fullDesc: `Интенсивная программа развития сценарного мастерства под руководством опытных консультантов.

**Структура:**
— 5 дней × 4 часа групповой работы
— Ежедневные индивидуальные консультации (30 мин/участник)
— Финальная читка сценария перед приглашёнными продюсерами

**Консультанты:**
— Линдси Датчер (Berlinale Talents Script Station)
— Нурлан Абенов (KAZAKHFILM, лауреат Государственной премии)

**Для кого:** Авторы полнометражных сценариев в разработке или на стадии 1-2 драфта`,
    date: '15–19 августа 2025', location: 'Алматы, Дом кино', isOnline: false,
    deadline: '30 июля 2025', fee: '25 000 ₸', spots: 12, applied: 7,
  },
  {
    id: 'e5', type: 'Воркшоп', icon: '🔧',
    title: 'DCP & Sound Design для независимых',
    shortDesc: 'Технический воркшоп по подготовке фильма к фестивальному прокату.',
    fullDesc: `Однодневный технический воркшоп для режиссёров и продюсеров, готовящих фильм к фестивальному прокату.

**Темы:**
— Создание DCP (Digital Cinema Package) своими руками
— Кодеки, битрейт, цветовое пространство для фестивалей
— Подготовка субтитров в стандарте DCSubtitle
— Мастеринг звука: требования Dolby Atmos и стерео

**Инструменты:** DaVinci Resolve (бесплатный вариант), OpenDCP, EasyDCP

**Онлайн или офлайн:** оба формата доступны`,
    date: '3 сентября 2025', location: 'Онлайн (Zoom)', isOnline: true,
    deadline: '27 августа 2025', fee: '8 000 ₸', spots: 30, applied: 18,
  },
]

const TYPE_COLORS: Record<string, string> = {
  'Питчинг': 'bg-violet-100 text-violet-700 border-violet-200',
  'Воркшоп': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Мастер-класс': 'bg-blue-100 text-blue-700 border-blue-200',
  'Копродукция': 'bg-amber-100 text-amber-700 border-amber-200',
}

function EventCard({ event }: { event: typeof EVENTS[0] }) {
  const [expanded, setExpanded] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', project: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const submit = () => {
    if (!form.name || !form.email) { toast.error('Заполните имя и email'); return }
    setSubmitted(true)
    toast.success('Заявка отправлена! Ожидайте подтверждения.')
    setShowForm(false)
  }

  const pct = Math.round((event.applied / event.spots) * 100)

  return (
    <div className="card overflow-hidden animate-fadeInUp">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{event.icon}</span>
            <span className={`badge border ${TYPE_COLORS[event.type] || 'bg-gray-100 text-gray-600'}`}>{event.type}</span>
            {event.isOnline && <span className="badge bg-sky-50 text-sky-700 border border-sky-200">Онлайн</span>}
          </div>
          <div className="text-right text-xs text-[var(--muted)]">
            <p className="font-semibold text-dark">{event.fee}</p>
          </div>
        </div>

        <h3 className="font-display font-bold text-lg leading-snug mb-2">{event.title}</h3>
        <p className="text-sm text-[var(--muted)] mb-3">{event.shortDesc}</p>

        <div className="flex flex-wrap gap-3 text-xs text-[var(--muted)] mb-3">
          <span className="flex items-center gap-1"><Calendar size={11}/>{event.date}</span>
          <span className="flex items-center gap-1"><MapPin size={11}/>{event.location}</span>
          <span className="font-medium text-dark">Дедлайн: {event.deadline}</span>
        </div>

        {/* Spots progress */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-[var(--muted)] mb-1">
            <span>Занято мест: {event.applied}/{event.spots}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-[var(--surface)] rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full transition-all duration-700" style={{width:`${pct}%`}}/>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setExpanded(!expanded)}
            className="btn-outline text-sm flex items-center gap-1">
            {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
            {expanded ? 'Свернуть' : 'Подробнее'}
          </button>
          {!submitted
            ? <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
                {event.type === 'Питчинг' ? '💼 Подать заявку' : '✏️ Записаться'}
              </button>
            : <span className="text-xs text-emerald-600 font-medium self-center">✓ Заявка подана</span>
          }
        </div>

        {/* Full description */}
        {expanded && (
          <div className="mt-4 p-4 bg-[var(--surface)] rounded-xl text-sm text-dark leading-relaxed whitespace-pre-line animate-fadeIn">
            {event.fullDesc}
          </div>
        )}

        {/* Application form */}
        {showForm && !submitted && (
          <div className="mt-4 p-4 border border-brand-200 rounded-xl bg-brand-50/30 animate-scale-in">
            <h4 className="font-semibold text-sm mb-3">Заявка на участие</h4>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
                placeholder="Ваше имя *" className="input-base text-sm"/>
              <input value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))}
                placeholder="Email *" type="email" className="input-base text-sm"/>
              <input value={form.project} onChange={e => setForm(p => ({...p, project: e.target.value}))}
                placeholder="Название проекта / фильма" className="input-base text-sm"/>
              <textarea value={form.message} onChange={e => setForm(p => ({...p, message: e.target.value}))}
                placeholder="Расскажите о себе и проекте..." rows={3} className="input-base text-sm resize-none"/>
              <div className="flex gap-2">
                <button onClick={submit} className="btn-primary text-sm flex items-center gap-1.5"><Send size={13}/>Отправить</button>
                <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Отмена</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function IndustryPage() {
  const { t } = useLang()
  const [activeType, setActiveType] = useState('all')
  const types = ['all', 'Питчинг', 'Воркшоп', 'Мастер-класс']
  const filtered = activeType === 'all' ? EVENTS : EVENTS.filter(e => e.type === activeType)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">Индустрия</h1>
        <p className="text-[var(--muted)]">Питчинги, мастер-классы, воркшопы и копродукционные рынки</p>
      </div>

      {/* Promo */}
      <div className="bg-dark text-white rounded-2xl p-6 mb-8 relative overflow-hidden animate-fadeInUp stagger-1">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl"/>
        <div className="relative">
          <div className="badge bg-brand-500 text-white mb-3">Казахстанский питчинг 2025</div>
          <h2 className="font-display text-2xl font-bold mb-2">Призовой фонд — 50M тенге</h2>
          <p className="text-white/60 mb-4 max-w-lg">Конкурс кинопроектов для независимых авторов. Победители получают финансирование и поддержку в продакшне.</p>
          <button onClick={() => { const el = document.getElementById('events'); el?.scrollIntoView({behavior:'smooth'}) }}
            className="btn-primary">Подать проект →</button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap mb-6 animate-fadeInUp stagger-2">
        {types.map(t => (
          <button key={t} onClick={() => setActiveType(t)}
            className={`tab-item ${activeType === t ? 'active' : ''}`}>
            {t === 'all' ? 'Все события' : t}
          </button>
        ))}
      </div>

      <div id="events" className="space-y-4">
        {filtered.map(event => <EventCard key={event.id} event={event}/>)}
      </div>
    </div>
  )
}
