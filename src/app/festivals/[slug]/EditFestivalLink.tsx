'use client'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import { useSession } from 'next-auth/react'

// Страница фестиваля общая для всех и кешируется, поэтому ссылку для своих показывает браузер.
// Права всё равно проверяет сервер
export function EditFestivalLink({ festivalId, createdById }: { festivalId: string; createdById: string | null }) {
  const user = useSession().data?.user
  if (!user || !(user.role === 'ADMIN' || (user.role === 'ORGANIZER' && user.id === createdById))) return null
  return (
    <Link href={`/organizer/festivals/${festivalId}`} className="btn-outline w-full justify-center">
      <Pencil size={14} aria-hidden /> Редактировать
    </Link>
  )
}
