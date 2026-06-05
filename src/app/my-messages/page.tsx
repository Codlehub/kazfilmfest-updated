'use client'
// src/app/my-messages/page.tsx

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Send, MessageCircle, ArrowLeft, Paperclip, FileText, FileArchive, X, Video } from 'lucide-react'
import toast from 'react-hot-toast'
import VideoCircleRecorder from '@/components/VideoCircleRecorder'

interface Message {
  id: string
  text: string | null
  senderId: string
  sender: { id: string; name: string }
  createdAt: string
  isRead: boolean
  fileUrl?: string | null
  fileName?: string | null
  fileType?: string | null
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

// ─── Вспомогательные функции ──────────────────────────────────────────────────
function getOther(conv: Conversation, userId?: string) {
  // Возвращаем собеседника (не текущего пользователя)
  if (conv.creatorId === userId) return conv.sender
  return conv.creator
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return 'Вчера'
  } else if (diffDays < 7) {
    return date.toLocaleDateString('ru-RU', { weekday: 'short' })
  } else {
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  }
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

// ─── Иконка файла ─────────────────────────────────────────────────────────────
function FileIcon({ type }: { type?: string | null }) {
  if (!type) return <FileText size={15} />
  if (type === 'application/pdf') return <FileText size={15} className="text-red-400" />
  if (type.includes('zip')) return <FileArchive size={15} className="text-yellow-400" />
  if (type.includes('word') || type.includes('msword')) return <FileText size={15} className="text-blue-400" />
  return <FileText size={15} />
}

// ─── Аватар-инициал ───────────────────────────────────────────────────────────
function Avatar({ name, size = 'md' }: { name?: string; size?: 'sm' | 'md' }) {
  const cls = size === 'sm'
    ? 'w-8 h-8 text-xs'
    : 'w-9 h-9 text-sm'
  return (
    <div className={`${cls} rounded-xl bg-brand-100 text-brand-700 font-bold flex items-center justify-center shrink-0`}>
      {name?.charAt(0).toUpperCase()}
    </div>
  )
}

// ─── Скелетон загрузки ────────────────────────────────────────────────────────
function ConversationSkeleton() {
  return (
    <div className="p-4 space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--subtle)] animate-pulse shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-24 bg-[var(--subtle)] rounded animate-pulse" />
            <div className="h-2.5 w-36 bg-[var(--subtle)] rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Пузырь сообщения ─────────────────────────────────────────────────────────
function MessageBubble({
  msg,
  isMine,
  formatTime,
}: {
  msg: Message
  isMine: boolean
  formatTime: (d: string) => string
}) {
  const isVideo = msg.fileType?.startsWith('video/')

  if (isVideo && msg.fileUrl) {
    return (
      <div className={`flex flex-col items-${isMine ? 'end' : 'start'} gap-1`}>
        <div className="relative">
          <video
            src={msg.fileUrl}
            className="w-[130px] h-[130px] sm:w-[160px] sm:h-[160px] rounded-full object-cover shadow-md ring-2 ring-brand-200"
            controls={false}
            loop
            playsInline
            onClick={e => e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause()}
            style={{ cursor: 'pointer' }}
          />
          <div className="absolute inset-0 rounded-full flex items-center justify-center pointer-events-none">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/30 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>
        <p className="text-xs text-[var(--muted)] px-1">{formatTime(msg.createdAt)}</p>
      </div>
    )
  }

  return (
    <div className={`max-w-[80%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
      isMine
        ? 'bg-brand-500 text-white rounded-br-sm'
        : 'bg-[var(--surface)] border border-[var(--border)] rounded-bl-sm'
    }`}>
      {msg.fileUrl && !isVideo && (
        <a
          href={msg.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-2 mb-1 hover:underline underline-offset-2 ${
            isMine ? 'text-white' : 'text-brand-600'
          }`}
        >
          <FileIcon type={msg.fileType} />
          <span className="text-xs font-medium truncate max-w-[180px]">
            {msg.fileName}
          </span>
        </a>
      )}
      {msg.text && <p className="leading-relaxed">{msg.text}</p>}
      <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-[var(--muted)]'}`}>
        {formatTime(msg.createdAt)}
      </p>
    </div>
  )
}

// ─── Главная страница ─────────────────────────────────────────────────────────
export default function MyMessagesPage() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [active, setActive] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [showVideoRecorder, setShowVideoRecorder] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }, [])

  // Загрузка переписок
  useEffect(() => {
    if (!session) return
    fetch('/api/messages')
      .then(r => r.json())
      .then(d => setConversations(d.conversations || []))
      .finally(() => setLoading(false))
  }, [session])

  const openConversation = useCallback(async (conv: Conversation) => {
    setActive(conv)
    setShowVideoRecorder(false)
    const res = await fetch(`/api/messages/${conv.id}`)
    const data = await res.json()
    setMessages(data.conversation?.messages || [])
    scrollToBottom()
    setTimeout(() => textInputRef.current?.focus(), 300)
  }, [scrollToBottom])

  const handleBack = useCallback(() => {
    setActive(null)
    setShowVideoRecorder(false)
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = [
      'application/pdf',
      'application/zip',
      'application/x-zip-compressed',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    if (!allowed.includes(file.type)) {
      toast.error('Только PDF, ZIP, DOC, DOCX')
      e.target.value = ''
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Макс. размер файла — 10MB')
      e.target.value = ''
      return
    }

    setPendingFile(file)
    e.target.value = ''
  }, [])

  const sendMessage = useCallback(async () => {
    if (!text.trim() && !pendingFile) return
    if (!active) return
    setSending(true)

    try {
      const recipientId = active.creatorId === userId ? active.senderId : active.creatorId
      let fileUrl: string | null = null
      let fileName: string | null = null
      let fileType: string | null = null

      if (pendingFile) {
        const fd = new FormData()
        fd.append('file', pendingFile)
        const uploadRes = await fetch('/api/messages/upload', { method: 'POST', body: fd })
        const uploadData = await uploadRes.json()
        if (!uploadRes.ok) {
          toast.error(uploadData.error || 'Ошибка загрузки файла')
          return
        }
        fileUrl = uploadData.url
        fileName = uploadData.fileName
        fileType = uploadData.fileType
      }

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: recipientId,
          text: text.trim() || null,
          fileUrl,
          fileName,
          fileType,
        }),
      })
      const data = await res.json()

      if (res.ok) {
        setMessages(prev => [...prev, data.message])
        setText('')
        setPendingFile(null)
        scrollToBottom()
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } finally {
      setSending(false)
    }
  }, [text, pendingFile, active, userId, scrollToBottom])

  const sendVideoCircle = useCallback(async (blob: Blob) => {
    if (!active) return

    console.log('=== sendVideoCircle ===')
    console.log('blob.size:', blob.size)
    console.log('blob.type:', blob.type)

    setShowVideoRecorder(false)
    setSending(true)
    try {
      const recipientId = active.creatorId === userId ? active.senderId : active.creatorId
      const mimeType = (blob.type || 'video/mp4').split(';')[0]
      const ext = (mimeType.includes('mp4') || mimeType.includes('quicktime')) ? 'mp4' : 'webm'

      console.log('mimeType:', mimeType, '| ext:', ext)

      const file = new File([blob], `video_${Date.now()}.${ext}`, { type: mimeType })
      console.log('file.size:', file.size, '| file.type:', file.type)

      const fd = new FormData()
      fd.append('file', file)

      console.log('Uploading...')
      const uploadRes = await fetch('/api/messages/upload', { method: 'POST', body: fd })
      const uploadData = await uploadRes.json()
      console.log('Upload response:', uploadRes.status, uploadData)

      if (!uploadRes.ok) {
        toast.error(uploadData.error || 'Ошибка загрузки видео')
        return
      }

      console.log('Sending message...')
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: recipientId,
          text: null,
          fileUrl: uploadData.url,
          fileName: uploadData.fileName,
          fileType: mimeType,
        }),
      })
      const data = await res.json()
      console.log('Message response:', res.status, data)

      if (res.ok) {
        setMessages(prev => [...prev, data.message])
        scrollToBottom()
      } else {
        toast.error(data.error || 'Ошибка отправки')
      }
    } catch (err) {
      console.error('sendVideoCircle error:', err)
      toast.error('Неизвестная ошибка')
    } finally {
      setSending(false)
    }
  }, [active, userId, scrollToBottom])

  // Получатель активной переписки
  const activeOther = useMemo(
    () => active ? getOther(active, userId) : null,
    [active, userId]
  )

  if (!session) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <p className="text-[var(--muted)] mb-4">Войдите чтобы видеть сообщения</p>
      <Link href="/auth/login" className="btn-primary">Войти</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-0 sm:px-6 py-0 sm:py-10 flex flex-col h-[100dvh] sm:h-auto">
      <h1 className="section-title px-4 sm:px-0 pt-4 sm:pt-0 mb-4 sm:mb-6">Сообщения</h1>

      <div className="flex gap-0 sm:gap-4 flex-1 sm:h-[600px] overflow-hidden">

        {/* ── Список переписок ── */}
        <div className={`
          flex-col
          w-full sm:w-72 sm:shrink-0
          border-0 sm:border border-[var(--border)]
          sm:rounded-2xl overflow-hidden
          ${active ? 'hidden sm:flex' : 'flex'}
        `}>
          <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
            <p className="text-sm font-semibold">Переписки</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <ConversationSkeleton />
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageCircle size={32} className="mx-auto text-[var(--muted)] mb-2" />
                <p className="text-sm text-[var(--muted)]">Нет переписок</p>
                <Link href="/creators" className="text-xs text-brand-500 hover:underline mt-1 block">
                  Найти автора →
                </Link>
              </div>
            ) : (
              conversations.map(conv => {
                const other = getOther(conv, userId)
                const last = conv.messages[0]
                const isActive = active?.id === conv.id
                return (
                  <button
                    key={conv.id}
                    onClick={() => openConversation(conv)}
                    className={`
                      w-full text-left p-4 border-b border-[var(--border)]
                      hover:bg-brand-50 active:bg-brand-100 transition-colors
                      min-h-[64px]
                      ${isActive ? 'bg-brand-50' : ''}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={other.name} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{other.name}</p>
                        {last && (
                          <p className="text-xs text-[var(--muted)] truncate">
                            {last.fileType?.startsWith('video/')
                              ? '🎥 Видео-сообщение'
                              : last.fileUrl
                              ? `📎 ${last.fileName}`
                              : last.text}
                          </p>
                        )}
                      </div>
                      {last && (
                        <p className="text-xs text-[var(--muted)] shrink-0">{formatDate(last.createdAt)}</p>
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* ── Чат ── */}
        <div className={`
          relative flex-1
          border-0 sm:border border-[var(--border)]
          sm:rounded-2xl overflow-hidden flex flex-col
          ${!active ? 'hidden sm:flex' : 'flex'}
        `}>
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-[var(--muted)]">
              <div className="text-center">
                <MessageCircle size={40} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Выберите переписку</p>
              </div>
            </div>
          ) : (
            <>
              {/* Шапка чата */}
              <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)] flex items-center gap-3 shrink-0">
                <button
                  onClick={handleBack}
                  className="sm:hidden flex items-center justify-center w-10 h-10 -ml-1 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                  aria-label="Назад к перепискам"
                >
                  <ArrowLeft size={20} />
                </button>
                <Avatar name={activeOther?.name} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{activeOther?.name}</p>
                  <p className="text-xs text-[var(--muted)] truncate">{activeOther?.city}</p>
                </div>
              </div>

              {/* Лента сообщений */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === userId ? 'justify-end' : 'justify-start'}`}
                  >
                    <MessageBubble
                      msg={msg}
                      isMine={msg.senderId === userId}
                      formatTime={formatTime}
                    />
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Видеорекордер — bottom sheet */}
              {showVideoRecorder && (
                <div className="absolute bottom-20 left-2 sm:left-4 z-50 shadow-xl">
                  <VideoCircleRecorder
                    onSend={sendVideoCircle}
                    onClose={() => setShowVideoRecorder(false)}
                  />
                </div>
              )}

              {/* Превью прикреплённого файла */}
              {pendingFile && (
                <div className="px-3 sm:px-4 pb-2 shrink-0">
                  <div className="flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2">
                    <FileIcon type={pendingFile.type} />
                    <span className="flex-1 truncate text-xs text-brand-700">{pendingFile.name}</span>
                    <button
                      onClick={() => setPendingFile(null)}
                      className="text-[var(--muted)] hover:text-red-500 transition-colors w-6 h-6 flex items-center justify-center"
                      aria-label="Убрать файл"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Панель ввода */}
              <div
                className="px-3 sm:px-4 py-3 border-t border-[var(--border)] flex gap-2 items-center shrink-0"
                style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.zip,.doc,.docx"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="Прикрепить файл (PDF, ZIP, DOC, DOCX)"
                  className="w-10 h-10 flex items-center justify-center text-[var(--muted)] hover:text-brand-500 active:text-brand-600 transition-colors shrink-0"
                  aria-label="Прикрепить файл"
                >
                  <Paperclip size={20} />
                </button>
                <button
                  onClick={() => setShowVideoRecorder(v => !v)}
                  title="Записать видео-кружок"
                  className={`w-10 h-10 flex items-center justify-center transition-colors shrink-0 ${
                    showVideoRecorder ? 'text-brand-500' : 'text-[var(--muted)] hover:text-brand-500'
                  }`}
                  aria-label="Записать видео"
                >
                  <Video size={20} />
                </button>

                <input
                  ref={textInputRef}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Написать сообщение..."
                  className="input-base flex-1 text-sm min-h-[44px]"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                />

                <button
                  onClick={sendMessage}
                  disabled={sending || (!text.trim() && !pendingFile)}
                  className="btn-primary w-10 h-10 flex items-center justify-center shrink-0 disabled:opacity-40"
                  aria-label="Отправить"
                >
                  {sending
                    ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <Send size={16} />
                  }
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
