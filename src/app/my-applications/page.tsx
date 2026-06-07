'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Film, Calendar, ExternalLink, RefreshCw, ChevronDown, ChevronUp, Upload, Play, FileAudio, Image, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { VideoPlayer } from '@/components/ui/VideoPlayer'
import { useLang } from '@/lib/i18n'

const SUPABASE_URL = 'https://qiftuqeabafgyyxbsrdb.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpZnR1cWVhYmFmZ3l5eGJzcmRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzgxMjQsImV4cCI6MjA5NTIxNDEyNH0.Iu-Pe4ZBozhdmkvW5eg3YusxCYAIyAb8R34VkI4STHQ'
const BUCKET = 'applications'

interface AppFile { name: string; url: string; type: 'video' | 'audio' | 'image' | 'other' }
interface Application {
  id: string
  festivalId: string
  festival: { name: string; city: string; slug: string }
  type: string
  status: string
  name: string
  email: string
  filmTitle?: string
  filmGenre?: string
  filmDuration?: number
  filmLink?: string
  message?: string
  createdAt: string
  metadata?: {
    fileUrls?: string[]
    publication?: string
    country?: string
    timezone?: string
    subtitlesRu?: string
    subtitlesEn?: string
    subtitlesStatus?: string
  }
}

function urlToAppFile(url: string): AppFile {
  const name = decodeURIComponent(url.split('/').pop() || 'файл').replace(/^\d+_[a-z0-9]+\./, 'файл.')
  const ext = url.split('.').pop()?.toLowerCase() || ''
  const type = ['mp4', 'mov', 'webm', 'avi'].includes(ext) ? 'video'
    : ['mp3', 'wav', 'ogg', 'aac'].includes(ext) ? 'audio'
    : ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext) ? 'image'
    : 'other'
  return { name, url, type }
}

async function uploadToSupabase(file: File): Promise<string> {
  const ext = file.name.split('.').pop()
  const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
  const res = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': file.type,
        'x-upsert': 'false',
      },
      body: file,
    }
  )
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `Ошибка загрузки: ${res.status}`)
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`
}

function FilePreview({ file, onRemove }: { file: AppFile; onRemove?: () => void }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-[var(--border)] rounded-xl p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {file.type === 'video'
            ? <Play size={14} className="text-brand-500 shrink-0"/>
            : file.type === 'audio'
            ? <FileAudio size={14} className="text-emerald-500 shrink-0"/>
            : <Image size={14} className="text-blue-500 shrink-0"/>}
          <span className="text-sm truncate">{file.name}</span>
        </div>
        <div className="flex gap-1 items-center">
          {file.type !== 'video' && (
            <button onClick={() => setOpen(!open)} className="text-xs text-brand-600 hover:underline">
              {open ? t('appHide') : t('appOpen')}
            </button>
          )}
          <a href={file.url} target="_blank" rel="noopener noreferrer"
            className="text-xs text-[var(--muted)] hover:text-brand-600 px-1">↗</a>
          {onRemove && (
            <button onClick={onRemove} className="p-1 text-red-400 hover:text-red-600">
              <X size={12}/>
            </button>
          )}
        </div>
      </div>
      {open && (
        <div className="mt-3">
          {file.type === 'video' ? (
            <p className="text-xs text-[var(--muted)] italic">{t('appVideoAbove')}</p>
          ) : file.type === 'audio' ? (
            <audio controls className="w-full" src={file.url}/>
          ) : file.type === 'image' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={file.url} alt={file.name} className="w-full rounded-lg max-h-64 object-contain"/>
          ) : (
            <a href={file.url} target="_blank" rel="noopener noreferrer"
              className="text-sm text-brand-600 hover:underline">{t('appOpenFile')} ↗</a>
          )}
        </div>
      )}
    </div>
  )
}

function ApplicationDetail({ app, onWithdraw }: { app: Application; onWithdraw: (id: string) => void }) {
  const { t } = useLang()
  const [expanded, setExpanded] = useState(false)
  const [files, setFiles] = useState<AppFile[]>(
    (app.metadata?.fileUrls || []).map(urlToAppFile)
  )
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const STATUS_MAP: Record<string, { label: string; cls: string; desc: string }> = {
    PENDING:   { label: t('appStatusPending'),   cls: 'status-pending',  desc: t('appStatusPendingDesc') },
    REVIEWING: { label: t('appStatusReviewing'), cls: 'status-review',   desc: t('appStatusReviewingDesc') },
    APPROVED:  { label: t('appStatusApproved'),  cls: 'status-approved', desc: t('appStatusApprovedDesc') },
    REJECTED:  { label: t('appStatusRejected'),  cls: 'status-rejected', desc: t('appStatusRejectedDesc') },
  }

  const TYPE_MAP: Record<string, string> = {
    DIRECTOR: t('appTypeDirector'),
    TEAM:     t('appTypeTeam'),
    AUDIENCE: t('appTypeAudience'),
    ONLINE:   t('appTypeOnline'),
    PRESS:    t('appTypePress'),
    SPONSOR:  t('appTypeSponsor'),
    CREATOR:  t('appTypeCreator'),
  }

  const st = STATUS_MAP[app.status] ?? { label: app.status, cls: '', desc: '' }
  const videoFile = files.find(f => f.type === 'video')
  const subtitlesRu = app.metadata?.subtitlesRu
  const subtitlesEn = app.metadata?.subtitlesEn
  const subtitlesStatus = app.metadata?.subtitlesStatus || 'none'

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToSupabase(file)
      const appFile = urlToAppFile(url)
      appFile.name = file.name
      setFiles(prev => [...prev, appFile])
      toast.success(t('appFileUploaded'))
    } catch (err: any) {
      toast.error(err.message || t('appFileError'))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="card p-5 animate-fadeInUp">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={st.cls}>{st.label}</span>
            <span className="text-xs text-[var(--muted)]">{TYPE_MAP[app.type] ?? app.type}</span>
          </div>
          <h3 className="font-display font-bold mb-1">{app.festival?.name}</h3>
          {app.filmTitle && (
            <p className="text-sm text-[var(--muted)] flex items-center gap-1">
              <Film size={12}/> {app.filmTitle}
            </p>
          )}
          <p className="text-xs text-[var(--muted)] flex items-center gap-1 mt-1">
            <Calendar size={11}/> {t('appSubmitted')}: {new Date(app.createdAt).toLocaleDateString('ru')}
          </p>
          <p className="text-xs mt-2 text-[var(--muted)] italic">{st.desc}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href={`/festivals/${app.festival?.slug}`} className="btn-outline text-xs py-1.5 px-3">
            <ExternalLink size={12}/> {t('appFestivalLink')}
          </Link>
          {app.status === 'PENDING' && (
            <button onClick={() => onWithdraw(app.id)} className="text-xs text-red-500 hover:underline">
              {t('appWithdraw')}
            </button>
          )}
          <button onClick={() => setExpanded(!expanded)} className="text-xs text-brand-600 flex items-center gap-1 hover:underline">
            {expanded
              ? <><ChevronUp size={12}/> {t('appHide')}</>
              : <><ChevronDown size={12}/> {t('appDetails')}</>}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-[var(--muted)] mb-0.5">{t('appId')}</p>
              <p className="font-mono text-xs">{app.id}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)] mb-0.5">{t('email')}</p>
              <p>{app.email}</p>
            </div>
            {app.filmGenre && (
              <div>
                <p className="text-xs text-[var(--muted)] mb-0.5">{t('fieldGenre')}</p>
                <p>{app.filmGenre}</p>
              </div>
            )}
            {app.filmDuration && (
              <div>
                <p className="text-xs text-[var(--muted)] mb-0.5">{t('appDuration')}</p>
                <p>{app.filmDuration} {t('appMin')}</p>
              </div>
            )}
          </div>

          {app.filmLink && (
            <div>
              <p className="text-xs text-[var(--muted)] mb-1">{t('appFilmLink')}</p>
              <a href={app.filmLink} target="_blank" rel="noopener noreferrer"
                className="text-sm text-brand-600 hover:underline break-all">
                {app.filmLink}
              </a>
            </div>
          )}

          {app.message && (
            <div>
              <p className="text-xs text-[var(--muted)] mb-1">{t('appMessage')}</p>
              <p className="text-sm bg-[var(--surface)] rounded-xl p-3">{app.message}</p>
            </div>
          )}

          {videoFile && (
            <div>
              <p className="text-xs text-[var(--muted)] mb-2 font-medium">{t('appVideo')}</p>
              <VideoPlayer
                videoUrl={videoFile.url}
                subtitlesRu={subtitlesRu}
                subtitlesEn={subtitlesEn}
                subtitlesStatus={subtitlesStatus}
                entityType="application"
                entityId={app.id}
                canGenerate={true}
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-[var(--muted)] font-medium">{t('appFiles')}</p>
              <button
                onClick={() => fileRef.current?.click()}
                className="text-xs text-brand-600 flex items-center gap-1 hover:underline"
                disabled={uploading}
              >
                <Upload size={11}/> {uploading ? t('appUploading') : t('appAddFile')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="video/*,audio/*,image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
            {files.length === 0 ? (
              <p className="text-xs text-[var(--muted)] italic">{t('appNoFiles')}</p>
            ) : (
              <div className="space-y-2">
                {files.map((f, i) => (
                  <FilePreview
                    key={i}
                    file={f}
                    onRemove={() => setFiles(prev => prev.filter((_, j) => j !== i))}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function MyApplicationsPage() {
  const { t } = useLang()
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  const fetchApps = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/applications')
      const data = await res.json()
      setApps(data.applications || [])
    } catch {
      toast.error(t('appLoadError'))
    }
    setLoading(false)
  }

  useEffect(() => { fetchApps() }, [])

  const withdraw = async (id: string) => {
    if (!confirm(t('appWithdrawConfirm'))) return
    try {
      const res = await fetch(`/api/applications?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        setApps(prev => prev.filter(a => a.id !== id))
        toast.success(t('appWithdrawn'))
      } else {
        toast.error(t('appError'))
      }
    } catch {
      setApps(prev => prev.filter(a => a.id !== id))
      toast(t('appWithdrawn'))
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center justify-between mb-8 animate-fadeInUp">
        <div>
          <h1 className="section-title mb-1">{t('myApplicationsTitle')}</h1>
          <p className="text-[var(--muted)] text-sm">{t('myApplicationsDesc')}</p>
        </div>
        <button onClick={fetchApps} disabled={loading} className="btn-outline flex items-center gap-2 text-sm">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/>
          {t('appRefresh')}
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-3"/>
              <div className="h-5 bg-gray-200 rounded w-48 mb-2"/>
              <div className="h-3 bg-gray-100 rounded w-24"/>
            </div>
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16 animate-fadeIn">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="font-display text-lg font-bold mb-2">{t('appEmpty')}</h2>
          <p className="text-[var(--muted)] text-sm mb-4">{t('appEmptyDesc')}</p>
          <Link href="/apply" className="btn-primary">{t('apply_btn')}</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map(app => (
            <ApplicationDetail key={app.id} app={app} onWithdraw={withdraw}/>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-brand-50 rounded-2xl border border-brand-100 animate-fadeInUp">
        <p className="text-sm text-brand-700">{t('appHint')}</p>
        <Link href="/apply" className="btn-primary mt-3 text-sm inline-flex">{t('applyTitle')}</Link>
      </div>
    </div>
  )
}
