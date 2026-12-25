'use client'
// src/app/auth/register/page.tsx
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Film } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', city: '' })
  const [loading, setLoading] = useState(false)
  const [accepted, setAccepted] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 8) { toast.error('Пароль минимум 8 символов'); return }
    if (!accepted) { toast.error('Примите соглашение и политику конфиденциальности'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, acceptTerms: accepted }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }

      await signIn('credentials', { email: form.email, password: form.password, redirect: false })
      toast.success('Аккаунт создан!')
      router.push('/profile')
    } finally {
      setLoading(false)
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
          <h1 className="text-xl font-bold">Создать аккаунт</h1>
          <p className="text-sm text-[var(--muted)] mt-1">Участвуйте в фестивалях и следите за своими заявками</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Имя *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required className="input-base" placeholder="Ваше имя" />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Email *</label>
            <input value={form.email} onChange={e => set('email', e.target.value)} type="email" required className="input-base" placeholder="email@example.com" />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Пароль *</label>
            <input value={form.password} onChange={e => set('password', e.target.value)} type="password" required className="input-base" placeholder="Минимум 8 символов" />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] font-medium mb-1">Город</label>
            <select value={form.city} onChange={e => set('city', e.target.value)} className="select-base" aria-label="Город">
              <option value="">Выберите город</option>
              <option>Алматы</option><option>Астана</option>
              <option>Шымкент</option><option>Атырау</option><option>Другой</option>
            </select>
          </div>
          <label className="flex items-start gap-2 text-xs text-[var(--muted)] leading-relaxed">
            <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} required className="mt-0.5 shrink-0" />
            <span>
              Я принимаю <Link href="/terms" target="_blank" className="text-brand-600 underline">Пользовательское соглашение</Link> и даю согласие на обработку персональных данных в соответствии с <Link href="/privacy" target="_blank" className="text-brand-600 underline">Политикой конфиденциальности</Link>
            </span>
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
            {loading ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--muted)] mt-4">
          Уже есть аккаунт?{' '}
          <Link href="/auth/login" className="text-brand-500 font-medium hover:text-brand-700">Войти</Link>
        </p>
      </div>
    </div>
  )
}
