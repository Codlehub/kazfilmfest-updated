'use client'
// src/app/search/page.tsx
import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import Link from 'next/link'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const search = async (q?: string) => {
    const searchQ = q || query
    if (!searchQ.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: `Поиск по платформе KazFilmFest: "${searchQ}". Найди все релевантные фестивали, фильмы или события. Ответь структурированно.` }],
        }),
      })
      const data = await res.json()
      setResults({ query: searchQ, answer: data.message })
    } finally {
      setLoading(false)
    }
  }

  const SMART_QUERIES = [
    'Экологические фестивали летом',
    'Молодёжное кино Казахстана',
    'Как подать заявку режиссёру',
    'Онлайн показы для зрителей',
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center mx-auto mb-4">
          <Sparkles size={22} className="text-brand-500" />
        </div>
        <h1 className="section-title mb-2">AI Поиск</h1>
        <p className="text-[var(--muted)]">Спросите на естественном языке — найдём фестивали, фильмы и события</p>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            placeholder="Например: экологические фестивали летом..."
            className="input-base pl-10 py-3"
            autoFocus
          />
        </div>
        <button onClick={() => search()} disabled={loading} className="btn-primary px-5">
          {loading ? '...' : 'Найти'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {SMART_QUERIES.map(q => (
          <button
            key={q}
            onClick={() => { setQuery(q); search(q) }}
            className="px-3 py-1.5 text-xs rounded-full bg-white border border-[var(--border)] text-[var(--muted)] hover:border-brand-300 hover:text-brand-600 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {results && (
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={15} className="text-brand-500" />
            <span className="text-xs font-semibold text-brand-600">AI-результат для: "{results.query}"</span>
          </div>
          <div className="text-sm text-dark leading-relaxed whitespace-pre-wrap">{results.answer}</div>
          <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-wrap gap-3">
            <Link href="/festivals" className="text-xs text-brand-500 hover:underline">Смотреть все фестивали →</Link>
            <Link href="/films" className="text-xs text-brand-500 hover:underline">Смотреть все фильмы →</Link>
          </div>
        </div>
      )}
    </div>
  )
}
