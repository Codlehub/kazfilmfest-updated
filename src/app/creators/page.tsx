// src/app/creators/page.tsx
import { prisma } from '@/lib/prisma'
import { CreatorsClient } from './CreatorsClient'

export const metadata = { title: 'Авторы — KazFilmFest' }

export default async function CreatorsPage() {
  const profiles = await prisma.creatorProfile.findMany({
    include: { user: { select: { name: true, city: true, bio: true } } },
    orderBy: { createdAt: 'desc' },
  }).catch(() => [])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-2">Авторы кино</h1>
      <p className="text-[var(--muted)] mb-8">Независимые кинематографисты Казахстана</p>
      <CreatorsClient profiles={profiles} />
    </div>
  )
}
