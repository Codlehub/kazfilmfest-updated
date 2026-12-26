'use client'
// src/app/organizer/create/page.tsx
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { EMPTY_FESTIVAL, FestivalMainFields } from '@/components/organizer/FestivalMainFields'

export default function CreateFestivalPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [form, setForm] = useState(EMPTY_FESTIVAL)
  const [submitting, setSubmitting] = useState(false)

  const role = session?.user?.role
  const canCreate = role === 'ADMIN' || role === 'ORGANIZER'

  if (status === 'loading') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full mx-auto" />
      </div>
    )
  }

  if (!canCreate) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold mb-2">Нет доступа</h1>
        <p className="text-[var(--muted)] mb-6">Создавать фестивали могут только администраторы и организаторы.</p>
        <Link href="/festivals" className="btn-primary">Вернуться к фестивалям</Link>
      </div>
    )
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch('/api/festivals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Ошибка создания')
      toast.success('Фестиваль создан. Добавьте обложку, программу и жюри')
      router.push(`/organizer/festivals/${data.festival.id}`)
    } catch (e: any) {
      toast.error(e.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/festivals" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] mb-6"><ArrowLeft size={16} aria-hidden /> Все фестивали</Link>
      <h1 className="font-display text-3xl font-bold mb-2">Создать фестиваль</h1>
      <p className="text-[var(--muted)] mb-8">Обложку, программу, жюри и фильмы добавите на следующем шаге</p>

      <div className="space-y-6">
        <FestivalMainFields value={form} isAdmin={role === 'ADMIN'} onChange={p => setForm(f => ({ ...f, ...p }))} />
        <div className="flex gap-3">
          <Link href="/festivals" className="btn-outline flex-1 justify-center">Отмена</Link>
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 justify-center">
            <Plus size={16} aria-hidden /> {submitting ? 'Создаём…' : 'Создать фестиваль'}
          </button>
        </div>
      </div>
    </div>
  )
}
