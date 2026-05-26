'use client'
// src/components/ui/Comments.tsx
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { MessageCircle, Send, LogIn } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Comment {
  id: string
  text: string
  createdAt: string
  user: { name: string; email: string }
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'только что'
  if (m < 60) return `${m} мин. назад`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} ч. назад`
  return `${Math.floor(h / 24)} д. назад`
}

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

export function Comments({ streamId, title }: { streamId: string; title?: string }) {
  const { data: session } = useSession()
  const [comments, setComments] = useState<Comment[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/comments?streamId=${streamId}`)
      .then(r => r.json())
      .then(data => { setComments(Array.isArray(data) ? data : []); setFetching(false) })
      .catch(() => setFetching(false))
  }, [streamId])

  const submit = async () => {
    if (!text.trim() || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamId, text }),
      })
      if (res.ok) {
        const newComment = await res.json()
        setComments(prev => [newComment, ...prev])
        setText('')
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } else {
        toast.error('Не удалось отправить комментарий')
      }
    } catch {
      toast.error('Ошибка сети')
    }
    setLoading(false)
  }

  return (
    <div className="mt-8 card p-5">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle size={18} className="text-brand-500" />
        <h3 className="font-display font-bold text-lg">{title ?? 'Обсуждение'}</h3>
        {comments.length > 0 && (
          <span className="badge bg-brand-50 text-brand-700">{comments.length}</span>
        )}
      </div>

      {/* Input */}
      {session ? (
        <div className="flex gap-3 mb-5">
          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
            {initials(session.user?.name ?? 'U')}
          </div>
          <div className="flex-1 flex gap-2">
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
              placeholder="Напишите комментарий... (Enter для отправки)"
              className="flex-1 resize-none rounded-xl border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 min-h-[72px]"
            />
            <button
              onClick={submit}
              disabled={!text.trim() || loading}
              className="btn-primary px-3 self-end disabled:opacity-40"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
        </div>
      ) : (
        <Link
          href="/auth/login"
          className="flex items-center gap-2 w-full p-4 rounded-xl border border-dashed border-[var(--border)] text-sm text-[var(--muted)] hover:border-brand-400 hover:text-brand-600 transition-colors mb-5"
        >
          <LogIn size={16} /> Войдите, чтобы оставить комментарий
        </Link>
      )}

      {/* Comments list */}
      {fetching ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-32" />
                <div className="h-3 bg-gray-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-[var(--muted)] text-sm">
          <MessageCircle size={32} className="mx-auto mb-2 opacity-30" />
          Будьте первым — оставьте комментарий
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
                {initials(c.user.name)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">{c.user.name}</span>
                  <span className="text-xs text-[var(--muted)]">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="text-sm text-[var(--muted)] leading-relaxed">{c.text}</p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  )
}
