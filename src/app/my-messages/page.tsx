'use client'
// src/app/my-messages/page.tsx

import { useState, useEffect, useRef } from 'react'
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

function FileIcon({ type }: { type?: string | null }) {
  if (!type) return <FileText size={15} />
  if (type === 'application/pdf') return <FileText size={15} className="text-red-400" />
  if (type.includes('zip')) return <FileArchive size={15} className="text-yellow-400" />
  if (type.includes('word') || type.includes('msword')) return <FileText size={15} className="text-blue-400" />
  return <FileText size={15} />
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
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [showVideoRecorder, setShowVideoRecorder] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/messages')
      .then(r => r.json())
      .then(d => setConversations(d.conversations || []))
      .finally(() => setLoading(false))
  }, [])

  const openConversation = async (conv: Conversation) => {
    setActive(conv)
    setShowVideoRecorder(false)
    const res = await fetch(`/api/messages/${conv.id}`)
    const data = await res.json()
    setMessages(data.conversation?.messages || [])
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
  }

  const sendMessage = async () => {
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
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } finally {
      setSending(false)
    }
  }

  const sendVideoCircle = async (blob: Blob) => {
    if (!active) return
    setShowVideoRecorder(false)
    setSending(true)
    try {
      const recipientId = active.creatorId === userId ? active.senderId : active.creatorId
      const fd = new FormData()
      fd.append('file', new File([blob], `video_${Date.now()}.webm`, { type: 'video/webm' }))
      const uploadRes = await fetch('/api/messages/upload', { method: 'POST', body: fd })
      const uploadData = await uploadRes.json()
      if (!uploadRes.ok) {
        toast.error(uploadData.error || 'Ошибка загрузки видео')
        return
      }

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: recipientId,
          text: null,
          fileUrl: uploadData.url,
          fileName: uploadData.fileName,
          fileType: 'video/webm',
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessages(prev => [...prev, data.message])
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } else {
        toast.error(data.error || 'Ошибка отправки')
      }
    } finally {
      setSending(false)
    }
  }

  const getOther = (conv: Conversation) =>
    conv.creatorId === userId ? conv.sender : conv.creator

  const formatTime = (d: string) =>
    new Date(d).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('ru', { day: 'numeric', month: 'short' })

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
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
                ))}
              </div>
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
                        {last && (
                          <p className="text-xs text-[var(--muted)] truncate">
                            {last.fileType === 'video/webm'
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

        {/* Чат */}
        <div className={`relative flex-1 border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col ${!active ? 'hidden sm:flex' : 'flex'}`}>
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-[var(--muted)]">
              <div className="text-center">
                <MessageCircle size={40} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Выберите переписку</p>
              </div>
            </div>
          ) : (
            <>
              {/* Шапка */}
              <div className="p-4 border-b border-[var(--border)] bg-[var(--surface)] flex items-center gap-3">
                <button onClick={() => { setActive(null); setShowVideoRecorder(false) }} className="sm:hidden text-[var(--muted)]">
                  <ArrowLeft size={18} />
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
                  const isVideo = msg.fileType === 'video/webm' || msg.fileType === 'video/mp4'
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      {/* Видео-кружок — без обычного пузыря */}
                      {isVideo && msg.fileUrl ? (
                        <div className={`flex flex-col items-${isMine ? 'end' : 'start'} gap-1`}>
                          <div className="relative">
                            <video
                              src={msg.fileUrl}
                              className="w-[160px] h-[160px] rounded-full object-cover shadow-md ring-2 ring-brand-200"
                              controls={false}
                              loop
                              playsInline
                              onClick={e => e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause()}
                              style={{ cursor: 'pointer' }}
                            />
                            {/* Иконка play поверх */}
                            <div className="absolute inset-0 rounded-full flex items-center justify-center pointer-events-none">
                              <div className="w-10 h-10 rounded-full bg-black/30 flex items-center justify-center">
                                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 ml-0.5">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-[var(--muted)] px-1">{formatTime(msg.createdAt)}</p>
                        </div>
                      ) : (
                        <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                          isMine
                            ? 'bg-brand-500 text-white rounded-br-sm'
                            : 'bg-[var(--surface)] border border-[var(--border)] rounded-bl-sm'
                        }`}>
                          {/* Обычный файл */}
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
                          {/* Текст */}
                          {msg.text && <p>{msg.text}</p>}
                          <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-[var(--muted)]'}`}>
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>

              {/* Видео-рекордер (попап над инпутом) */}
              {showVideoRecorder && (
                <div className="absolute bottom-20 left-4 z-50 shadow-xl">
                  <VideoCircleRecorder
                    onSend={sendVideoCircle}
                    onClose={() => setShowVideoRecorder(false)}
                  />
                </div>
              )}

              {/* Превью прикреплённого файла */}
              {pendingFile && (
                <div className="px-4 pb-2">
                  <div className="flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2">
                    <FileIcon type={pendingFile.type} />
                    <span className="flex-1 truncate text-xs text-brand-700">{pendingFile.name}</span>
                    <button
                      onClick={() => setPendingFile(null)}
                      className="text-[var(--muted)] hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Ввод */}
              <div className="p-4 border-t border-[var(--border)] flex gap-2 items-center">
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
                  className="text-[var(--muted)] hover:text-brand-500 transition-colors shrink-0"
                >
                  <Paperclip size={18} />
                </button>
                <button
                  onClick={() => setShowVideoRecorder(v => !v)}
                  title="Записать видео-кружок"
                  className={`transition-colors shrink-0 ${showVideoRecorder ? 'text-brand-500' : 'text-[var(--muted)] hover:text-brand-500'}`}
                >
                  <Video size={18} />
                </button>
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Написать сообщение..."
                  className="input-base flex-1 text-sm"
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || (!text.trim() && !pendingFile)}
                  className="btn-primary px-4"
                >
                  <Send size={14} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
