'use client'
import { useState } from 'react'
import { Share2, Copy, Check } from 'lucide-react'
import { useLang } from '@/lib/i18n'

interface Props {
  title: string
  url?: string
  className?: string
}

export function ShareButtons({ title, url, className = '' }: Props) {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(title)

  const copy = () => {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const links = [
    { label: 'Telegram', icon: '✈️', color: 'bg-sky-50 text-sky-700 hover:bg-sky-100', href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}` },
    { label: 'WhatsApp', icon: '💬', color: 'bg-green-50 text-green-700 hover:bg-green-100', href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { label: 'ВКонтакте', icon: '🔵', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100', href: `https://vk.com/share.php?url=${encodedUrl}&title=${encodedTitle}` },
  ]

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      <span className="text-xs text-[var(--muted)] flex items-center gap-1"><Share2 size={12} />{t('share')}:</span>
      {links.map(l => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"
          className={`share-btn ${l.color}`}>
          <span>{l.icon}</span>{l.label}
        </a>
      ))}
      <button onClick={copy} className="share-btn bg-gray-50 text-gray-600 hover:bg-gray-100">
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? 'Скопировано!' : t('shareCopy')}
      </button>
    </div>
  )
}
