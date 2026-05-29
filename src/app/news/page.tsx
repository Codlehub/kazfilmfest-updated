'use client'
import { useState, useEffect } from 'react'
import { Calendar, ExternalLink, RefreshCw, Newspaper } from 'lucide-react'

interface NewsItem {
  id: string
  title: string
  description: string
  link: string
  source: string
  image: string | null
  date: string
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&auto=format&fit=crop',
]

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchNews = async () => {
    setLoading(true)
    setError(false)
    try {
      const res = await fetch('/api/news')
      const data = await res.json()
      setNews(data.news || [])
    } catch {
      setError(true)
    }
    setLoading(false)
  }

  useEffect(() => { fetchNews() }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center justify-between mb-8 animate-fadeInUp">
        <div>
          <h1 className="section-title mb-2">Новости</h1>
          <p className="text-[var(--muted)]">Актуальные новости о кинофестивалях Казахстана</p>
        </div>
        <button onClick={fetchNews} disabled={loading} className="btn-outline flex items-center gap-2 text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/>
          Обновить
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="h-48 bg-gray-200"/>
              <div className="p-5 space-y-3">
                <div className="h-3 bg-gray-200 rounded w-24"/>
                <div className="h-4 bg-gray-200 rounded w-full"/>
                <div className="h-4 bg-gray-100 rounded w-3/4"/>
                <div className="h-3 bg-gray-100 rounded w-1/2"/>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-16">
          <Newspaper size={48} className="mx-auto mb-4 opacity-20"/>
          <p className="text-[var(--muted)]">Не удалось загрузить новости</p>
          <button onClick={fetchNews} className="btn-primary mt-4">Попробовать снова</button>
        </div>
      )}

      {!loading && !error && news.length === 0 && (
        <div className="text-center py-16">
          <Newspaper size={48} className="mx-auto mb-4 opacity-20"/>
          <p className="text-[var(--muted)]">Новостей пока нет</p>
        </div>
      )}

      {!loading && news.length > 0 && (
        <>
          {/* Главная новость */}
          <a href={news[0].link} target="_blank" rel="noopener noreferrer"
            className="card overflow-hidden mb-6 block group animate-fadeInUp hover:shadow-lg transition-shadow">
            <div className="relative h-64 overflow-hidden">
              <img
                src={news[0].image || FALLBACK_IMAGES[0]}
                alt={news[0].title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGES[0] }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"/>
              <div className="absolute bottom-0 left-0 p-5 text-white">
                <p className="text-xs opacity-70 mb-1 flex items-center gap-1">
                  <Calendar size={11}/> {news[0].date} · {news[0].source}
                </p>
                <h2 className="font-display font-bold text-xl leading-tight">{news[0].title}</h2>
              </div>
            </div>
            {news[0].description && (
              <div className="p-5">
                <p className="text-sm text-[var(--muted)] line-clamp-2">{news[0].description}</p>
                <span className="text-xs text-brand-600 flex items-center gap-1 mt-3">
                  <ExternalLink size={11}/> Читать на {news[0].source}
                </span>
              </div>
            )}
          </a>

          {/* Остальные новости */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {news.slice(1).map((item, i) => (
              <a key={item.id} href={item.link} target="_blank" rel="noopener noreferrer"
                className={`card overflow-hidden block group hover:shadow-md transition-shadow animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={item.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => { (e.target as HTMLImageElement).src = FALLBACK_IMAGES[i % FALLBACK_IMAGES.length] }}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1 mb-2">
                    <Calendar size={10}/> {item.date} · {item.source}
                  </p>
                  <h3 className="font-display font-bold text-sm leading-snug line-clamp-3 mb-2 group-hover:text-brand-600 transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-[var(--muted)] line-clamp-2">{item.description}</p>
                  )}
                  <span className="text-xs text-brand-600 flex items-center gap-1 mt-3">
                    <ExternalLink size={10}/> Читать полностью
                  </span>
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
