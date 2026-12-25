'use client'
// src/app/auth/reset/page.tsx
import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Film } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLang } from '@/lib/i18n'

function ResetForm() {
  const { t } = useLang()
  const router = useRouter()
  const token = useSearchParams().get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) { toast.error(t('settingsPasswordShort')); return }
    if (password !== confirm) { toast.error(t('settingsPasswordMismatch')); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error)
      toast.success(t('resetDone'))
      router.push('/auth/login')
    } catch (err: any) {
      toast.error(err?.message || t('forgotError'))
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="card p-6 text-center text-sm">
        <p className="mb-4">{t('resetNoToken')}</p>
        <Link href="/auth/forgot" className="btn-primary">{t('forgotTitle')}</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="card p-6 space-y-4">
      <div>
        <label htmlFor="reset-password" className="block text-xs text-[var(--muted)] font-medium mb-1">{t('resetNewPassword')}</label>
        <input id="reset-password" value={password} onChange={e => setPassword(e.target.value)} type="password" required minLength={8} autoComplete="new-password" className="input-base" placeholder="••••••••" />
      </div>
      <div>
        <label htmlFor="reset-confirm" className="block text-xs text-[var(--muted)] font-medium mb-1">{t('resetConfirmPassword')}</label>
        <input id="reset-confirm" value={confirm} onChange={e => setConfirm(e.target.value)} type="password" required minLength={8} autoComplete="new-password" className="input-base" placeholder="••••••••" />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
        {loading ? '…' : t('resetSubmit')}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  const { t } = useLang()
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
          <h1 className="text-xl font-bold">{t('resetTitle')}</h1>
        </div>
        <Suspense fallback={null}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  )
}
