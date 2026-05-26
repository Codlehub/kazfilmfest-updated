'use client'
// src/app/festivals/[slug]/FavoriteButton.tsx
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Heart } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export function FavoriteButton({ festivalId }: { festivalId: string }) {
  const { data: session } = useSession()
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  const toggle = async () => {
    if (!session) {
      toast.error('Войдите, чтобы сохранять фестивали')
      router.push('/auth/login')
      return
    }
    const res = await fetch('/api/favorites', {
      method: saved ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ festivalId }),
    })
    if (res.ok) {
      setSaved(!saved)
      toast.success(saved ? 'Удалено из избранного' : 'Добавлено в избранное')
    }
  }

  return (
    <button onClick={toggle} className={`btn-outline w-full justify-center gap-2 ${saved ? 'text-brand-500 border-brand-300' : ''}`}>
      <Heart size={16} className={saved ? 'fill-brand-500 text-brand-500' : ''} />
      {saved ? 'В избранном' : 'В избранное'}
    </button>
  )
}
