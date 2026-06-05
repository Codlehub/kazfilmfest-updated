'use client'
import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Sparkles } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Какой фестиваль для моего фильма?',
  'Как подать заявку?',
  'Фестивали летом в Алматы',
  'Купить билет онлайн',
]

export function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Привет! Я AI-ассистент KazFilmFest. Помогу найти подходящий фестиваль, подать заявку или ответить на вопросы о казахстанском кино. 🎬' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    (window as any).__openChat = () => setOpen(true)
  }, [])

  const send = async (text?: string) => {
    const q = text || input.trim()
    if (!q || loading) return
    setInput('')
    const newMessages: Message[] = [...messages, { role: 'user', content: q }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })
      const data = await res.json()
      setMessages(m => [...m, { role: 'assistant', content: data.message }])
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Произошла ошибка. Попробуйте ещё раз.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* ✅ Оверлей на мобильном — закрывает чат тапом по фону */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20 sm:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="chat-widget">
        {/* Chat window */}
        {open && (
          <div className={`
            bg-white border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col overflow-hidden
            
            fixed z-50
            bottom-0 left-0 right-0 rounded-b-none
            sm:absolute sm:bottom-16 sm:right-0 sm:left-auto sm:rounded-2xl
            
            w-full sm:w-96
            
            h-[70vh] sm:h-[500px]
            max-h-[calc(100dvh-64px)] sm:max-h-[calc(100vh-120px)]
          `}>

            {/* Header */}
            <div className="bg-dark text-white px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center">
                  <Sparkles size={15}/>
                </div>
                <div>
                  <div className="text-sm font-semibold">KazFilmFest AI</div>
                  <div className="text-[10px] text-white/50 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"/>
                    На связи
                  </div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white p-1">
                <X size={18}/>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-brand-500 text-white rounded-br-sm'
                      : 'bg-surface text-dark rounded-bl-sm border border-[var(--border)]'
                  }`}>
                    {m.content.split('\n').map((line, j, arr) => (
                      <span key={j}>{line}{j < arr.length - 1 && <br/>}</span>
                    ))}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-surface border border-[var(--border)] rounded-2xl rounded-bl-sm px-3 py-2">
                    <div className="flex gap-1">
                      {[0,1,2].map(i => (
                        <span key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--muted)] animate-bounce"
                          style={{ animationDelay: `${i*0.15}s` }}/>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef}/>
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1 shrink-0">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-xs px-2.5 py-1.5 rounded-full bg-surface border border-[var(--border)] text-[var(--muted)] hover:border-brand-300 hover:text-brand-600 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="border-t border-[var(--border)] p-2 flex gap-2 shrink-0">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Задайте вопрос..."
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] text-sm bg-surface outline-none focus:border-brand-300 focus:bg-white transition-all"
              />
              <button
                onClick={() => send()}
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center hover:bg-brand-700 disabled:opacity-40 transition-all shrink-0"
              >
                <Send size={15}/>
              </button>
            </div>
          </div>
        )}

        {/* FAB */}
        <button
          onClick={() => setOpen(!open)}
          className="w-14 h-14 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-lg shadow-brand-500/40 hover:bg-brand-700 transition-all hover:scale-105 relative z-50"
        >
          {open ? <X size={22}/> : <MessageCircle size={22}/>}
        </button>
      </div>
    </>
  )
}
