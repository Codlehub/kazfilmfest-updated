'use client'
// src/components/organizer/ImageField.tsx
import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const MAX_SIDE = 1600

// Уменьшает фото до 1600 px: снимок с телефона иначе не пройдёт лимит Vercel 4,5 МБ
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')!
  // У JPEG нет прозрачности, без подложки прозрачные места стали бы чёрными
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('Не удалось обработать картинку')), 'image/jpeg', 0.86))
}

export function ImageField({ festivalId, label, value, onChange, shape = 'wide' }: {
  festivalId: string
  label: string
  value: string
  onChange: (url: string) => void
  shape?: 'wide' | 'poster' | 'square'
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const size = { wide: 'w-full aspect-[16/9]', poster: 'w-24 aspect-[2/3]', square: 'w-24 aspect-square' }[shape]

  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const blob = await shrink(file).catch(() => { throw new Error('Не удалось открыть картинку. Подойдут JPG, PNG и WebP') })
      const body = new FormData()
      body.append('image', new File([blob], 'image.jpg', { type: 'image/jpeg' }))
      const res = await fetch(`/api/festivals/${festivalId}/image`, { method: 'POST', body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Не удалось загрузить картинку')
      onChange(data.url)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div>
      <span className="block text-sm font-medium mb-1">{label}</span>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" tabIndex={-1} aria-hidden onChange={e => pick(e.target.files?.[0])} />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} aria-label={`${label}: ${value ? 'заменить' : 'загрузить'}`}
        className={`${size} rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] overflow-hidden flex items-center justify-center text-[var(--muted)] hover:border-brand-400`}>
        {busy ? <Loader2 size={20} className="animate-spin" /> : value
          ? <img src={value} alt="" className="w-full h-full object-cover" />
          : <ImagePlus size={20} aria-hidden />}
      </button>
      {value && !busy && (
        <button type="button" onClick={() => onChange('')} className="mt-1 text-xs text-red-600 inline-flex items-center gap-1"><Trash2 size={11} aria-hidden /> Убрать</button>
      )}
    </div>
  )
}
