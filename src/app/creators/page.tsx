// src/app/creators/page.tsx
import { prisma } from '@/lib/prisma'
import { CreatorsClient } from './CreatorsClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('Авторы', 'Режиссёры, сценаристы, операторы и продюсеры Казахстана: найдите команду и партнёров для фильма.')
export const dynamic = 'force-dynamic'

export default async function CreatorsPage() {
  const creators = await prisma.user.findMany({
    where: {
      creatorProfile: { isNot: null },
      privacyShowInCreators: true,
    },
    include: { creatorProfile: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  }).catch(() => [])

  const mapped = creators.map(u => ({
    id: u.id,
    name: u.name,
    city: u.city,
    bio: u.bio,
    avatar: u.avatar ?? null,
    initials: u.name?.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) ?? '',
    speciality: u.creatorProfile?.speciality || 'Кино',
    level: u.creatorProfile?.level || 'Новичок',
    needs: u.creatorProfile?.needs || [],
    portfolio: u.creatorProfile?.portfolio ?? null,
    lookingFor: u.creatorProfile?.lookingFor ?? null,
    films: (u.creatorProfile as any)?.films || [],
    userType: (u.creatorProfile as any)?.userType || 'creator',
    privacyWhoCanMessage: u.privacyWhoCanMessage,
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          {/* Заголовок рендерится на клиенте через CreatorsClient → creatorsTitle */}
          Авторы
        </h1>
        <p className="text-[var(--muted)]">
          Режиссёры, сценаристы и аниматоры Казахстана
        </p>
      </div>
      <CreatorsClient creators={mapped} />
    </div>
  )
}
