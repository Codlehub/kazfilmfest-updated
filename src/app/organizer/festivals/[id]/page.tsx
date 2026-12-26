// src/app/organizer/festivals/[id]/page.tsx
import { getServerSession } from 'next-auth'
import { notFound, redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { pageMeta } from '@/lib/site'
import { canEditFestival } from '@/lib/festivals'
import { FestivalEditor } from '@/components/organizer/FestivalEditor'

export const metadata = { ...pageMeta('Редактор фестиваля', 'Описание, программа, жюри и фильмы фестиваля.'), robots: { index: false } }

export default async function EditFestivalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/auth/login')

  const [festival, catalog] = await Promise.all([
    prisma.festival.findUnique({
      where: { id },
      include: {
        schedule: { orderBy: [{ date: 'asc' }, { time: 'asc' }] },
        jury: { orderBy: { id: 'asc' } },
        films: { orderBy: { id: 'asc' }, include: { film: true } },
      },
    }),
    prisma.film.findMany({
      orderBy: { title: 'asc' },
      select: { id: true, title: true, director: true, year: true, country: true, synopsis: true, poster: true, trailer: true },
    }),
  ])
  // Чужой фестиваль для организатора выглядит так же, как несуществующий
  if (!festival || !canEditFestival(session.user, festival)) notFound()

  return <FestivalEditor festival={JSON.parse(JSON.stringify(festival))} catalog={catalog} isAdmin={session.user.role === 'ADMIN'} />
}
