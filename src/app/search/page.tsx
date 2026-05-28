'use client'
import { useState, useRef } from 'react'
import { Search, Sparkles, Film, Calendar, User, X } from 'lucide-react'
import Link from 'next/link'
import { useLang } from '@/lib/i18n'
import { ShareButtons } from '@/components/ui/ShareButtons'

const ALL_ITEMS = [
  { type: 'festival', title: 'Евразия IFF', subtitle: 'Алматы · Сентябрь 2025 · Международный', href: '/festivals/eurasia-iff', tags: ['международный','авторское','документальное'] },
  { type: 'festival', title: 'Astana Eco Film', subtitle: 'Астана · Июнь 2025 · Экологический', href: '/festivals/astana-eco-film', tags: ['экология','документальное','природа'] },
  { type: 'festival', title: 'Astana IFF', subtitle: 'Астана · Октябрь 2025 · Индустриальный', href: '/festivals/astana-iff', tags: ['индустрия','питчинг','копродукция'] },
  { type: 'festival', title: 'Turan Film Festival', subtitle: 'Алматы · Май 2025 · Тюркский мир', href: '/festivals/turan-film-festival', tags: ['тюркский','исторический','документальное'] },
  { type: 'festival', title: 'Almaty Film Festival', subtitle: 'Алматы · Ноябрь 2025 · Городской', href: '/festivals/almaty-film-festival', tags: ['короткометражное','анимация','независимое'] },
  { type: 'film', title: 'Балхаш', subtitle: 'реж. Асель Нуркенова · 2024 · Документальный', href: '/films', tags: ['казахстан','документальное','экология','аральское море'] },
  { type: 'film', title: 'Степь зовёт', subtitle: 'реж. Бауыржан Шакенов · 2024 · Драма', href: '/films', tags: ['казахстан','эпос','история','кочевники'] },
  { type: 'film', title: 'Огни Алматы', subtitle: 'реж. Дина Смаилова · 2023 · Короткометражный', href: '/films', tags: ['алматы','ночь','городское','короткий метр'] },
  { type: 'film', title: 'Son of the Nomad', subtitle: 'реж. Yermek Tursunov · 2023 · Драма', href: '/films', tags: ['казахстан','франция','копродукция','каннский'] },
  { type: 'creator', title: 'Асель Нуркенова', subtitle: 'Документальная режиссура · Алматы', href: '/creators', tags: ['режиссёр','документальное','экология'] },
  { type: 'creator', title: 'Бауыржан Шакенов', subtitle: 'Режиссёр · Алматы', href: '/creators', tags: ['режиссёр','драма','история'] },
  { type: 'event', title: 'Казахстанский питчинг 2025', subtitle: 'Алматы · 20 июня 2025', href: '/industry', tags: ['питчинг','финансирование','проект'] },
  { type: 'event', title: 'Воркшоп по монтажу', subtitle: 'Астана · 5 июля 2025 · Онлайн', href: '/industry', tags: ['воркшоп','монтаж','постпродакшн'] },
]

const TYPE_ICONS: Record<string, any> = { festival: Calendar, film: Film, creator: User, event: Sparkles }
const TYPE_LABELS: Record<string, string> = { festival: 'Фестиваль', film: 'Фильм', creator: 'Автор', event: 'Событие' }
const TYPE_COLORS: Record<string, string> = { festival: 'bg-blue-50 text-blue-700', film: 'bg-amber-50 text-amber-700', creator: 'bg-emerald-50 text-emerald-700', event: 'bg-violet-50 text-violet-700' }

const SMART_QUERIES = ['Экологические фестивали', 'Казахстанское кино', 'Питчинги и воркшопы', 'Онлайн показы', 'Документальное кино', 'Молодёжные режиссёры']

export default function SearchPage() {
  const { t } = useLang()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const inputRef = useRef<HTMLInputElement>(null)

  const q = query.toLowerCase().trim()
  const results = q
    ? ALL_ITEMS.filter(item => {
        if (filter !== 'all' && item.type !== filter) return false
        return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q) || item.tags.some(t => t.includes(q))
      })
    : []

  const clear = () => { setQuery(''); inputRef.current?.focus() }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="text-center mb-8 animate-fadeInUp">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center mx-auto mb-4">
          <Search size={22} className="text-brand-500"/>
        </div>
        <h1 className="section-title mb-2">{t('searchTitle')}</h1>
        <p className="text-[var(--muted)]">{t('searchPlaceholder')}</p>
      </div>

      <div className="relative mb-4 animate-fadeInUp stagger-1">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"/>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')} className="input-base pl-10 pr-10 py-3 text-base"
          autoFocus/>
        {query && (
          <button onClick={clear} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-dark">
            <X size={16}/>
          </button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap mb-6 animate-fadeInUp stagger-2">
        {['all','festival','film','creator','event'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`tab-item text-xs ${filter === f ? 'active' : ''}`}>
            {f === 'all' ? 'Все' : TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      {!q && (
        <div className="animate-fadeIn">
          <p className="text-xs text-[var(--muted)] mb-3 font-medium">БЫСТРЫЙ ПОИСК</p>
          <div className="flex flex-wrap gap-2 mb-8">
            {SMART_QUERIES.map(sq => (
              <button key={sq} onClick={() => setQuery(sq)}
                className="px-3 py-1.5 text-xs rounded-full bg-white border border-[var(--border)] text-[var(--muted)] hover:border-brand-300 hover:text-brand-600 transition-colors active:scale-95">
                {sq}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[{label:'Фестивали',href:'/festivals',icon:Calendar,desc:'Все кинофестивали Казахстана'},
              {label:'Фильмы',href:'/films',icon:Film,desc:'Казахстанское и мировое кино'},
              {label:'Авторы',href:'/creators',icon:User,desc:'Режиссёры и сценаристы'},
              {label:'Индустрия',href:'/industry',icon:Sparkles,desc:'Питчинги и воркшопы'}].map(({label,href,icon:Icon,desc}) => (
              <Link key={label} href={href} className="card-hover p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
                  <Icon size={18} className="text-brand-600"/>
                </div>
                <div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-[var(--muted)]">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {q && results.length === 0 && (
        <div className="text-center py-12 animate-fadeIn">
          <div className="text-4xl mb-3">🔍</div>
          <p className="font-display font-bold mb-1">{t('noResults')}</p>
          <p className="text-[var(--muted)] text-sm">Попробуйте другой запрос</p>
        </div>
      )}

      {q && results.length > 0 && (
        <div className="animate-fadeIn">
          <p className="text-xs text-[var(--muted)] mb-3 font-medium">{t('searchResults')}: {results.length}</p>
          <div className="space-y-2">
            {results.map((item, i) => {
              const Icon = TYPE_ICONS[item.type]
              return (
                <Link key={i} href={item.href}
                  className={`card-hover p-4 flex items-center gap-3 animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TYPE_COLORS[item.type]}`}>
                    <Icon size={17}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-snug">{item.title}</p>
                    <p className="text-xs text-[var(--muted)] truncate">{item.subtitle}</p>
                  </div>
                  <span className={`badge text-xs shrink-0 ${TYPE_COLORS[item.type]}`}>{TYPE_LABELS[item.type]}</span>
                </Link>
              )
            })}
          </div>
          <div className="mt-6 pt-4 border-t border-[var(--border)]">
            <ShareButtons title={`Поиск «${query}» — KazFilmFest`}/>
          </div>
        </div>
      )}
    </div>
  )
}
