'use client'
// src/app/auth/login/page.tsx
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Film, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const result = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (result?.ok) {
      toast.success('Добро пожаловать!')
      router.push('/profile')
    } else {
      toast.error('Неверный email или пароль')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg)]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-display font-bold text-2xl mb-4">
            <span className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <Film size={20} className="text-white" />
            </span>
            Kaz<span className="text-brand-500">Film</span>Fest
          </Link>
          <h1 className="text-xl font-bold">Войти в аккаунт</h1>
          <p className="text-sm text-[var(--muted)] mt-1">Следите за заявками и избранными фестивалями</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required className="input-base" placeholder="email@example.com" />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Пароль</label>
            <div className="relative">
              <input value={password} onChange={e => setPassword(e.target.value)} type={showPass ? 'text' : 'password'} required className="input-base pr-10" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-right mt-1.5">
              <Link href="/auth/forgot" className="text-xs text-brand-600 underline">Забыли пароль?</Link>
            </p>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--muted)] mt-4">
          Нет аккаунта?{' '}
          <Link href="/auth/register" className="text-brand-500 font-medium hover:text-brand-700">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  )
}
