'use client'
import Link from 'next/link'
import { Film } from 'lucide-react'
import { useLang } from '@/lib/i18n'

export default function NotFound() {
  const { t } = useLang()
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <Film size={48} className="mx-auto text-brand-500 mb-4" aria-hidden />
      <p className="font-display text-6xl font-bold mb-2">404</p>
      <h1 className="font-display text-2xl font-bold mb-2">{t('notFoundTitle')}</h1>
      <p className="text-[var(--muted)] mb-6">{t('notFoundDesc')}</p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/" className="btn-primary">{t('notFoundHome')}</Link>
        <Link href="/festivals" className="btn-outline">{t('allFestivals')}</Link>
      </div>
    </div>
  )
}
