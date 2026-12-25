'use client'
// src/app/auth/forgot/page.tsx
import { useState } from 'react'
import Link from 'next/link'
import { Film, MailCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLang } from '@/lib/i18n'

export default function ForgotPasswordPage() {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error)
      setSent(true)
    } catch (err: any) {
      toast.error(err?.message || t('forgotError'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg)]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-display font-bold text-2xl mb-4">
            <span className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <Film size={20} className="text-white" />
            </span>
            KazFilmFest
          </Link>
          <h1 className="text-xl font-bold">{t('forgotTitle')}</h1>
          <p className="text-sm text-[var(--muted)] mt-1">{t('forgotDesc')}</p>
        </div>

        {sent ? (
          <div className="card p-6 text-center">
            <MailCheck size={40} className="mx-auto text-emerald-500 mb-3" aria-hidden />
            <p className="text-sm">{t('forgotSent')}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="card p-6 space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-xs text-[var(--muted)] font-medium mb-1">Email</label>
              <input id="forgot-email" value={email} onChange={e => setEmail(e.target.value)} type="email" required autoComplete="email" className="input-base" placeholder="email@example.com" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
              {loading ? '…' : t('forgotSubmit')}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-[var(--muted)] mt-4">
          <Link href="/auth/login" className="text-brand-600 font-medium underline">{t('forgotBackToLogin')}</Link>
        </p>
      </div>
    </div>
  )
}
