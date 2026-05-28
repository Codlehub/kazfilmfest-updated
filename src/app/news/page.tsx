'use client'
import { useState } from 'react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { Calendar, Tag, ExternalLink, ThumbsUp } from 'lucide-react'

const NEWS = [
  {
    id: 1, date: '26 мая 2025',
    title: 'Казахстанский фильм «Степь зовёт» покоряет европейские фестивали',
    content: 'Режиссёр Бауыржан Шакенов объявил о включении своей эпической драмы в программу Берлинского МКФ 2026. Это первый казахстанский полнометражный фильм в основном конкурсе Берлинале за последние десять лет. Картина уже получила Гран-при Turan Film Festival и номинирована на казахстанский «Оскар».',
    tag: 'Международное', tagColor: 'badge bg-blue-50 text-blue-700',
    image: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=600&auto=format&fit=crop',
    likes: 142, source: 'КазИнформ',
  },
  {
    id: 2, date: '22 мая 2025',
    title: 'Открыт приём заявок на Евразия IFF 2025 — дедлайн 1 июля',
    content: 'Флагманский кинофестиваль Казахстана объявил о старте приёма заявок. В этом году фестиваль расширяет конкурсную программу: добавлены секции VR-кино и короткометражного анимационного фильма. Ожидается более 2 000 заявок из 60 стран. Онлайн-регистрация доступна на сайте фестиваля.',
    tag: 'Заявки', tagColor: 'badge bg-emerald-50 text-emerald-700',
    image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop',
    likes: 89, source: 'KazFilmFest',
  },
  {
    id: 3, date: '18 мая 2025',
    title: 'Astana Eco Film — победители 2025: «Балхаш» берёт главный приз',
    content: 'Документальный фильм Асель Нуркеновой «Балхаш» об усыхании одноимённого озера получил Гран-при экологического кинофестиваля. Жюри отметило выдающуюся операторскую работу и актуальность темы. Специальный приз достался казахско-германской копродукции «Последний ледник».',
    tag: 'Результаты', tagColor: 'badge bg-amber-50 text-amber-700',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&auto=format&fit=crop',
    likes: 211, source: 'Astana Eco Film',
  },
  {
    id: 4, date: '14 мая 2025',
    title: 'KazFilmFest запускает новый раздел «Онлайн-трансляции» с YouTube интеграцией',
    content: 'Платформа KazFilmFest обновила раздел онлайн-показов: теперь доступны прямые трансляции и архивные записи фестивальных мероприятий через интеграцию с YouTube. Добавлена поддержка субтитров на казахском, русском и английском языках, а также система лайков и комментариев в реальном времени.',
    tag: 'Платформа', tagColor: 'badge bg-violet-50 text-violet-700',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop',
    likes: 67, source: 'KazFilmFest',
  },
  {
    id: 5, date: '10 мая 2025',
    title: 'Казахстан представит 3 фильма на Каннском МКФ 2025',
    content: 'Министерство культуры Казахстана объявило об официальном участии трёх казахстанских картин в параллельных программах Каннского кинофестиваля. «Son of the Nomad» войдёт в «Двухнедельник режиссёров», «Аральское море» — в программу ACID, а анимационный короткометражный «Степи» — в Cinéfondation.',
    tag: 'Международное', tagColor: 'badge bg-blue-50 text-blue-700',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop',
    likes: 334, source: 'Министерство культуры РК',
  },
  {
    id: 6, date: '5 мая 2025',
    title: 'Казахстанский питчинг 2025: призовой фонд увеличен до 50 млн тенге',
    content: 'Организаторы главного конкурса кинопроектов Казахстана объявили об увеличении призового фонда. В 2025 году на питчинг подано рекордное количество заявок — более 300 проектов. Финалисты будут объявлены в июне, церемония вручения призов пройдёт в рамках Astana IFF в октябре.',
    tag: 'Индустрия', tagColor: 'badge bg-rose-50 text-rose-700',
    image: 'https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?w=600&auto=format&fit=crop',
    likes: 156, source: 'Astana IFF',
  },
]

export default function NewsPage() {
  const { t } = useLang()
  const [likes, setLikes] = useState<Record<number,number>>({})
  const [likedSet, setLikedSet] = useState<Set<number>>(new Set())
  const [expanded, setExpanded] = useState<number|null>(null)

  const toggleLike = (id: number, base: number) => {
    setLikes(prev => ({ ...prev, [id]: (prev[id] ?? base) + (likedSet.has(id) ? -1 : 1) }))
    setLikedSet(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <h1 className="section-title mb-2">{t('news')}</h1>
      <p className="text-[var(--muted)] mb-8">Последние события из мира казахстанского кино</p>

      <div className="space-y-6">
        {NEWS.map((n, i) => (
          <article key={n.id} className={`card-hover p-0 overflow-hidden animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
            {n.image && (
              <div className="h-44 overflow-hidden">
                <img src={n.image} alt={n.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <span className={n.tagColor}>{n.tag}</span>
                <span className="text-xs text-[var(--muted)] flex items-center gap-1"><Calendar size={11}/>{n.date}</span>
                <span className="text-xs text-[var(--muted)] ml-auto">{n.source}</span>
              </div>
              <h2 className="font-display font-bold text-lg mb-2 leading-snug">{n.title}</h2>
              <p className={`text-sm text-[var(--muted)] leading-relaxed ${expanded === n.id ? '' : 'line-clamp-3'}`}>{n.content}</p>
              <button onClick={() => setExpanded(expanded === n.id ? null : n.id)}
                className="text-xs text-brand-500 hover:underline mt-1">
                {expanded === n.id ? 'Свернуть ↑' : 'Читать полностью →'}
              </button>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border)]">
                <button onClick={() => toggleLike(n.id, n.likes)}
                  className={`flex items-center gap-1.5 text-sm transition-all active:scale-95 ${likedSet.has(n.id) ? 'text-brand-500 font-semibold' : 'text-[var(--muted)] hover:text-brand-500'}`}>
                  <ThumbsUp size={14} className={likedSet.has(n.id) ? 'fill-current' : ''} />
                  {likes[n.id] ?? n.likes}
                </button>
                <ShareButtons title={n.title} url={`${typeof window !== 'undefined' ? window.location.origin : ''}/news#${n.id}`} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
