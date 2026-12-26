// src/app/festivals/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { acceptsApplications, daysToDeadline, deadlineLabel, formatDate, formatDateShort, isFestivalPast } from '@/lib/utils'
import { MapPin, Calendar, Globe, Clock, ArrowLeft, Users, Film, Star } from 'lucide-react'
import { FavoriteButton } from './FavoriteButton'
import { EditFestivalLink } from './EditFestivalLink'
import { pageMeta } from '@/lib/site'

const TYPE_LABELS: Record<string, string> = {
  INTERNATIONAL: 'Международный', NATIONAL: 'Национальный',
  ECOLOGICAL: 'Экологический', YOUTH: 'Молодёжный', URBAN: 'Городской', ONLINE: 'Онлайн'
}
const TYPE_BADGE: Record<string, string> = {
  INTERNATIONAL: 'badge-intl', NATIONAL: 'badge bg-gray-100 text-gray-700', ECOLOGICAL: 'badge-eco',
  YOUTH: 'badge-youth', URBAN: 'badge-urban', ONLINE: 'badge-online',
}

// Страница пересобирается раз в час: число заявок и пометка «Прошёл» не застывают на дате деплоя
export const revalidate = 3600

export async function generateStaticParams() {
  const festivals = await prisma.festival.findMany({ select: { slug: true } }).catch(() => [])
  return festivals.map(f => ({ slug: f.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const festival = await prisma.festival.findUnique({ where: { slug } }).catch(() => null)
  if (!festival) return { title: 'Фестиваль не найден — KazFilmFest' }
  const description = festival.description.length > 160 ? festival.description.slice(0, 157) + '…' : festival.description
  const meta = pageMeta(festival.name, description)
  return festival.coverImage ? { ...meta, openGraph: { ...meta.openGraph, images: [festival.coverImage] } } : meta
}

export default async function FestivalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const festival = await prisma.festival.findUnique({
    where: { slug },
    include: {
      schedule: { orderBy: [{ date: 'asc' }, { time: 'asc' }] },
      jury: { orderBy: { id: 'asc' } },
      films: { orderBy: { id: 'asc' }, include: { film: true } },
      _count: { select: { applications: true, favorites: true } },
    },
  }).catch(() => null)

  if (!festival) notFound()

  const badge = TYPE_BADGE[festival.type] || 'badge'
  const past = isFestivalPast(festival)
  const open = acceptsApplications(festival)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/festivals" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-dark mb-6">
        <ArrowLeft size={16} /> Все фестивали
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            {festival.coverImage && <img src={festival.coverImage} alt="" className="w-full aspect-[16/9] object-cover rounded-2xl mb-5" />}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={badge}>{TYPE_LABELS[festival.type]}</span>
              {festival.isFeatured && <span className="badge bg-brand-600 text-white">★ Главный</span>}
              {festival.isOnline && <span className="badge-online">📡 Онлайн</span>}
              {past && <span className="badge bg-gray-100 text-gray-700">Прошёл</span>}
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">{festival.name}</h1>
            <p className="text-[var(--muted)] text-base leading-relaxed whitespace-pre-line">{festival.description}</p>
          </div>

          {/* Schedule */}
          {festival.schedule.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold mb-4">Программа / Расписание</h2>
              <div className="space-y-2">
                {festival.schedule.map(item => (
                  <div key={item.id} className="bg-white border border-[var(--border)] rounded-xl p-4 flex gap-4">
                    <div className="text-center min-w-[48px]">
                      <div className="font-bold text-brand-600 text-sm">{formatDateShort(item.date)}</div>
                      <div className="text-xs text-[var(--muted)]">{item.time}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{item.title}</div>
                      {item.description && <div className="text-xs text-[var(--muted)] mt-0.5">{item.description}</div>}
                      {item.venue && <div className="text-xs text-[var(--muted)] mt-0.5">📍 {item.venue}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Jury */}
          {festival.jury.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold mb-4">Жюри</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {festival.jury.map(member => (
                  <div key={member.id} className="bg-white border border-[var(--border)] rounded-xl p-4 flex gap-3">
                    {member.photo
                      ? <img src={member.photo} alt="" loading="lazy" className="w-14 h-14 rounded-full object-cover shrink-0" />
                      : <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold shrink-0">
                          {member.name.charAt(0)}
                        </div>}
                    <div>
                      <div className="font-semibold text-sm">{member.name}</div>
                      <div className="text-xs text-[var(--muted)]">{member.role}</div>
                      {member.country && <div className="text-xs text-[var(--muted)]">🌍 {member.country}</div>}
                      {member.bio && <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">{member.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Films in program */}
          {festival.films.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold mb-4">Фильмы в программе</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {festival.films.map(ff => (
                  <div key={ff.id} className="bg-white border border-[var(--border)] rounded-xl p-4 flex gap-3">
                    {ff.film.poster && <img src={ff.film.poster} alt="" loading="lazy" className="w-16 aspect-[2/3] rounded-lg object-cover shrink-0" />}
                    <div>
                      <div className="font-semibold text-sm">{ff.film.title}</div>
                      <div className="text-xs text-[var(--muted)]">{ff.film.director} · {ff.film.year}</div>
                      {ff.isWinner && <div className="text-xs text-amber-600 font-semibold mt-1">🏆 {ff.award}</div>}
                      {ff.section && <div className="text-xs mt-1"><span className="badge bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]">{ff.section}</span></div>}
                      {ff.film.trailer && <a href={ff.film.trailer} target="_blank" rel="noopener noreferrer" className="inline-block text-xs text-brand-600 underline mt-1.5">Трейлер</a>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Info card */}
          <div className="card p-5 sticky top-20">
            <div className="space-y-3 mb-5">
              <div className="flex items-center gap-2 text-sm">
                <MapPin size={16} className="text-brand-500 shrink-0" />
                <span className="text-[var(--muted)]">Город:</span>
                <span className="font-medium">{festival.city}</span>
              </div>
              {festival.startDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={16} className="text-brand-500 shrink-0" />
                  <span className="text-[var(--muted)]">Даты:</span>
                  <span className="font-medium">
                    {festival.endDate
                      ? `${formatDateShort(festival.startDate)} — ${formatDate(festival.endDate)}`
                      : formatDate(festival.startDate)}
                  </span>
                </div>
              )}
              {festival.isOnline && (
                <div className="flex items-center gap-2 text-sm">
                  <Globe size={16} className="text-brand-500 shrink-0" />
                  <span className="text-[var(--muted)]">Формат:</span>
                  <span className="font-medium">Очно + Онлайн</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Users size={16} className="text-brand-500 shrink-0" />
                <span className="text-[var(--muted)]">Заявок:</span>
                <span className="font-medium">{festival._count.applications}</span>
              </div>
            </div>

            {open && festival.deadline && (
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-3 mb-4 text-center">
                <Clock size={14} className="text-brand-500 mx-auto mb-1" />
                <div className="text-brand-700 font-bold text-sm">{deadlineLabel(daysToDeadline(festival.deadline))}</div>
                <div className="text-xs text-[var(--muted)] mt-1">до {formatDate(festival.deadline)}, 23:59 по времени Астаны</div>
              </div>
            )}

            <div className="space-y-2">
              {past ? (
                <p className="text-sm text-[var(--muted)] text-center pb-1">Фестиваль прошёл. Заявки и билеты закрыты.</p>
              ) : !open && festival.deadline ? (
                <p className="text-sm text-[var(--muted)] text-center pb-1">Приём заявок закрыт {formatDate(festival.deadline)}</p>
              ) : (
                <Link href={`/apply?festival=${festival.slug}`} className="btn-primary w-full justify-center">
                  Подать заявку
                </Link>
              )}
              {!past && (
                <Link href={`/tickets?festival=${festival.slug}`} className="btn-outline w-full justify-center">
                  Купить билет
                </Link>
              )}
              <FavoriteButton festivalId={festival.id} />
              <EditFestivalLink festivalId={festival.id} createdById={festival.createdById} />
            </div>

            {festival.website && (
              <a href={festival.website} target="_blank" rel="noopener noreferrer" className="block text-center text-xs text-brand-600 hover:text-brand-700 mt-3">
                Официальный сайт →
              </a>
            )}
          </div>

          {/* Genre tags */}
          {festival.genre.length > 0 && (
            <div className="card p-4">
              <h2 className="text-sm font-semibold mb-2">Жанры</h2>
              <div className="flex flex-wrap gap-2">
                {festival.genre.map(g => (
                  <span key={g} className="px-2.5 py-1 text-xs rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]">{g}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
