'use client'
// src/app/my-messages/page.tsx
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Send, MessageCircle, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

interface Message {
  id: string
  text: string
  senderId: string
  sender: { id: string; name: string }
  createdAt: string
  isRead: boolean
}

interface Conversation {
  id: string
  creatorId: string
  senderId: string
  creator: { id: string; name: string; city: string }
  sender: { id: string; name: string; city: string }
  messages: Message[]
  updatedAt: string
}

export default function MyMessagesPage() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [active, setActive] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/messages')
      .then(r => r.json())
      .then(d => setConversations(d.conversations || []))
      .finally(() => setLoading(false))
  }, [])

  const openConversation = async (conv: Conversation) => {
    setActive(conv)
    const res = await fetch(`/api/messages/${conv.id}`)
    const data = await res.json()
    setMessages(data.conversation?.messages || [])
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const sendMessage = async () => {
    if (!text.trim() || !active) return
    setSending(true)
    try {
      const recipientId = active.creatorId === userId ? active.senderId : active.creatorId
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId: recipientId, text }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessages(prev => [...prev, data.message])
        setText('')
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } finally {
      setSending(false)
    }
  }

  const getOther = (conv: Conversation) =>
    conv.creatorId === userId ? conv.sender : conv.creator

  const formatTime = (d: string) => new Date(d).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
  const formatDate = (d: string) => new Date(d).toLocaleDateString('ru', { day: 'numeric', month: 'short' })

  if (!session) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <p className="text-[var(--muted)] mb-4">Войдите чтобы видеть сообщения</p>
      <Link href="/auth/login" className="btn-primary">Войти</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-6">Сообщения</h1>

      <div className="flex gap-4 h-[600px]">
        {/* Список переписок */}
        <div className={`w-72 shrink-0 border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col ${active ? 'hidden sm:flex' : 'flex'}`}>
          <div className="p-4 border-b border-[var(--border)] bg-[var(--surface)]">
            <p className="text-sm font-semibold">Переписки</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse"/>)}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageCircle size={32} className="mx-auto text-[var(--muted)] mb-2"/>
                <p className="text-sm text-[var(--muted)]">Нет переписок</p>
                <Link href="/creators" className="text-xs text-brand-500 hover:underline mt-1 block">
                  Найти автора →
                </Link>
              </div>
            ) : (
              conversations.map(conv => {
                const other = getOther(conv)
                const last = conv.messages[0]
                return (
                  <button
                    key={conv.id}
                    onClick={() => openConversation(conv)}
                    className={`w-full text-left p-4 border-b border-[var(--border)] hover:bg-brand-50 transition-colors ${active?.id === conv.id ? 'bg-brand-50' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 font-bold text-sm flex items-center justify-center shrink-0">
                        {other.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{other.name}</p>
                        {last && <p className="text-xs text-[var(--muted)] truncate">{last.text}</p>}
                      </div>
                      {last && <p className="text-xs text-[var(--muted)] shrink-0">{formatDate(last.createdAt)}</p>}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Чат */}
        <div className={`flex-1 border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col ${!active ? 'hidden sm:flex' : 'flex'}`}>
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-[var(--muted)]">
              <div className="text-center">
                <MessageCircle size={40} className="mx-auto mb-2 opacity-30"/>
                <p className="text-sm">Выберите переписку</p>
              </div>
            </div>
          ) : (
            <>
              {/* Шапка */}
              <div className="p-4 border-b border-[var(--border)] bg-[var(--surface)] flex items-center gap-3">
                <button onClick={() => setActive(null)} className="sm:hidden text-[var(--muted)]">
                  <ArrowLeft size={18}/>
                </button>
                <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 font-bold text-sm flex items-center justify-center">
                  {getOther(active).name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm">{getOther(active).name}</p>
                  <p className="text-xs text-[var(--muted)]">{getOther(active).city}</p>
                </div>
              </div>

              {/* Сообщения */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map(msg => {
                  const isMine = msg.senderId === userId
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                        isMine
                          ? 'bg-brand-500 text-white rounded-br-sm'
                          : 'bg-[var(--surface)] border border-[var(--border)] rounded-bl-sm'
                      }`}>
                        <p>{msg.text}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-[var(--muted)]'}`}>
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef}/>
              </div>

              {/* Ввод */}
              <div className="p-4 border-t border-[var(--border)] flex gap-2">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Написать сообщение..."
                  className="input-base flex-1 text-sm"
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !text.trim()}
                  className="btn-primary px-4"
                >
                  <Send size={14}/>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
