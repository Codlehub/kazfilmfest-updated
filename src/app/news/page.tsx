// src/app/news/page.tsx
export const metadata = { title: 'Новости — KazFilmFest' }

const NEWS = [
  { id: 1, date: '20 мая 2025', title: 'Turan Film Festival объявил победителей', content: 'Лучшим фильмом признан "Степь зовёт" режиссёра Асель Нуркеновой. Специальный приз жюри получил документальный фильм об Арале.', tag: 'Результаты' },
  { id: 2, date: '15 мая 2025', title: 'Открыт приём заявок на Евразию IFF 2025', content: 'Deadline для режиссёров — 1 июля. Фестиваль примет работы из 40+ стран в категориях: полный метр, короткий метр, документальное кино.', tag: 'Заявки' },
  { id: 3, date: '10 мая 2025', title: 'Казахстан на Каннском МКФ 2025', content: 'Три казахстанских фильма вошли в программу Каннского кинофестиваля. Это рекордное представительство за всю историю.', tag: 'Международное' },
  { id: 4, date: '5 мая 2025', title: 'KazFilmFest запускает AI-подбор фестивалей', content: 'Новый AI-ассистент платформы поможет режиссёрам подобрать подходящий фестиваль по описанию фильма и автоматически составить питч-лист.', tag: 'Платформа' },
]

const TAG_COLORS: Record<string, string> = {
  'Результаты': 'badge bg-emerald-50 text-emerald-700',
  'Заявки': 'badge bg-blue-50 text-blue-700',
  'Международное': 'badge-intl',
  'Платформа': 'badge-online',
}

export default function NewsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Новости</h1>
      <p className="text-[var(--muted)] mb-8">Последние события из мира казахстанского кино</p>

      <div className="space-y-4">
        {NEWS.map(n => (
          <article key={n.id} className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <span className={TAG_COLORS[n.tag] || 'badge bg-surface border border-[var(--border)]'}>{n.tag}</span>
              <span className="text-xs text-[var(--muted)]">{n.date}</span>
            </div>
            <h2 className="font-display font-bold text-lg mb-2">{n.title}</h2>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{n.content}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
