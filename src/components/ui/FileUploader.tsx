'use client'
// src/components/ui/FileUploader.tsx
import { useRef, useState, DragEvent, ChangeEvent } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Upload, X, FileVideo, FileAudio, Image, CheckCircle, AlertCircle } from 'lucide-react'
import { uploadPrivateFile } from '@/lib/upload-client'

const ACCEPTED = {
  'image/jpeg': { ext: '.jpg/.jpeg', icon: Image, label: 'Изображение JPEG' },
  'image/png': { ext: '.png', icon: Image, label: 'Изображение PNG' },
  'video/mp4': { ext: '.mp4', icon: FileVideo, label: 'Видео MP4' },
  'audio/mpeg': { ext: '.mp3', icon: FileAudio, label: 'Аудио MP3' },
}

// Больше бесплатный тариф Supabase не принимает
const MAX_SIZE_MB = 50
const MAX_BYTES = MAX_SIZE_MB * 1024 * 1024

type Status = 'idle' | 'dragging' | 'uploading' | 'success' | 'error'

export interface UploadedFile {
  name: string
  size: number
  type: string
  url: string
}

function formatBytes(b: number) {
  if (b < 1024) return `${b} Б`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} КБ`
  return `${(b / 1024 / 1024).toFixed(1)} МБ`
}

function FileIcon({ type }: { type: string }) {
  const info = ACCEPTED[type as keyof typeof ACCEPTED]
  const Icon = info?.icon ?? Upload
  return <Icon size={20} className="text-brand-500" />
}

// Файл уходит в приватное хранилище по подписанной ссылке; прогресс условный
async function uploadFile(file: File, onProgress: (val: number | ((p: number) => number)) => void): Promise<string> {
  const progressInterval = setInterval(() => {
    onProgress((p: number) => Math.min(p + Math.random() * 15, 90))
  }, 200)

  try {
    const { url } = await uploadPrivateFile('application', file, file.name)
    clearInterval(progressInterval)
    onProgress(100)
    return url
  } catch (e) {
    clearInterval(progressInterval)
    throw e
  }
}

export function FileUploader({
  label,
  onFilesChange,
}: {
  label?: string
  onFilesChange?: (files: UploadedFile[]) => void
}) {
  const { data: session, status: authStatus } = useSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)

  const validate = (file: File): string | null => {
    if (!Object.keys(ACCEPTED).includes(file.type)) {
      return `Формат не поддерживается: ${file.name}. Разрешены JPEG, PNG, MP4, MP3.`
    }
    if (file.size > MAX_BYTES) {
      return `Файл слишком большой: ${formatBytes(file.size)}. Максимум ${MAX_SIZE_MB} МБ.`
    }
    return null
  }

  const processFile = async (file: File) => {
    const err = validate(file)
    if (err) { setError(err); setStatus('error'); return }

    setError('')
    setStatus('uploading')
    setProgress(0)

    try {
      const url = await uploadFile(file, setProgress)
      const newFile = { name: file.name, size: file.size, type: file.type, url }
      setFiles(prev => {
        const updated = [...prev, newFile]
        onFilesChange?.(updated)
        return updated
      })
      setStatus('success')
      setTimeout(() => setStatus('idle'), 2000)
    } catch (e: any) {
      setError(e.message || 'Не удалось загрузить файл')
      setStatus('error')
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setStatus('idle')
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  const removeFile = (idx: number) => {
    setFiles(prev => {
      const updated = prev.filter((_, i) => i !== idx)
      onFilesChange?.(updated)
      return updated
    })
  }

  // Файлы приватные и лежат в папке автора, поэтому прикрепить их можно только после входа
  if (authStatus !== 'loading' && !session) {
    return (
      <div className="w-full">
        {label && <p className="text-sm font-semibold mb-2">{label}</p>}
        <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-6 text-center">
          <Upload size={28} className="mx-auto text-[var(--muted)] mb-2" />
          <p className="text-sm">Чтобы прикрепить фильм или постер, войдите в аккаунт</p>
          <Link href="/auth/login" className="btn-primary text-sm mt-3">Войти</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      {label && <p className="text-sm font-semibold mb-2">{label}</p>}

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setStatus('dragging') }}
        onDragLeave={() => setStatus('idle')}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          status === 'dragging'
            ? 'border-brand-500 bg-brand-50'
            : status === 'success'
            ? 'border-emerald-400 bg-emerald-50'
            : status === 'error'
            ? 'border-red-400 bg-red-50'
            : 'border-[var(--border)] hover:border-brand-400 hover:bg-brand-50/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.mp4,.mp3"
          className="hidden"
          onChange={onChange}
        />

        {status === 'uploading' ? (
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin mx-auto" />
            <p className="text-sm font-medium text-brand-600">Загружается в облако... {Math.round(progress)}%</p>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-brand-500 h-1.5 rounded-full transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : status === 'success' ? (
          <div className="space-y-1">
            <CheckCircle size={32} className="mx-auto text-emerald-500" />
            <p className="text-sm font-semibold text-emerald-700">Файл сохранён в облаке!</p>
          </div>
        ) : status === 'error' ? (
          <div className="space-y-2">
            <AlertCircle size={32} className="mx-auto text-red-500" />
            <p className="text-sm font-semibold text-red-700">Ошибка</p>
            <p className="text-xs text-red-500">{error}</p>
            <p className="text-xs text-red-400">Нажмите, чтобы выбрать другой файл</p>
          </div>
        ) : (
          <div className="space-y-3">
            <Upload size={32} className={`mx-auto ${status === 'dragging' ? 'text-brand-500' : 'text-[var(--muted)]'}`} />
            <div>
              <p className="text-sm font-semibold">Перетащите файл или нажмите для выбора</p>
              <p className="text-xs text-[var(--muted)] mt-1">JPEG, PNG, MP4, MP3 · до {MAX_SIZE_MB} МБ</p>
            </div>
          </div>
        )}
      </div>

      {/* Accepted formats */}
      <div className="flex flex-wrap gap-2 mt-3">
        {Object.entries(ACCEPTED).map(([mime, info]) => {
          const Icon = info.icon
          return (
            <span key={mime} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--muted)]">
              <Icon size={11} /> {info.ext}
            </span>
          )
        })}
      </div>

      {/* Uploaded files list */}
      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] bg-white">
              <FileIcon type={f.type} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{f.name}</p>
                <p className="text-xs text-[var(--muted)]">{formatBytes(f.size)}</p>
              </div>
              {f.type.startsWith('image/') && (
                <img src={f.url} alt={f.name} className="w-10 h-10 rounded-lg object-cover border border-[var(--border)]" />
              )}
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-brand-500 hover:underline px-1"
                onClick={e => e.stopPropagation()}
              >
                ↗
              </a>
              <button
                onClick={e => { e.stopPropagation(); removeFile(i) }}
                className="p-1.5 rounded-lg hover:bg-red-50 text-[var(--muted)] hover:text-red-500 transition-colors"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
