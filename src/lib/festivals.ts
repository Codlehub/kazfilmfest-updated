// src/lib/festivals.ts
// Проверка и права для редактора фестивалей, только для сервера
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { PUBLIC_BUCKET } from '@/lib/storage'

const text = (max: number, message: string) => z.string().trim().min(1, message).max(max, 'Слишком длинный текст')
const optional = (max: number) => z.string().trim().max(max, 'Слишком длинный текст').nullish().transform(v => v || null)
// Только http(s): ссылка вида javascript: выполнилась бы у посетителя
const link = z.string().trim().max(500).nullish().transform(v => v || null)
  .refine(v => !v || /^https?:\/\/\S+$/i.test(v), 'Ссылка должна начинаться с https://')
const day = (message: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message)
  .refine(v => !Number.isNaN(Date.parse(v)), message)
const optionalDay = (message: string) => z.union([day(message), z.literal('')]).nullish().transform(v => v || null)

const mainFields = {
  name: text(200, 'Укажите название'),
  nameKz: optional(200),
  description: text(5000, 'Добавьте описание'),
  city: text(100, 'Укажите город'),
  startDate: day('Укажите дату начала'),
  endDate: optionalDay('Проверьте дату окончания'),
  deadline: optionalDay('Проверьте дедлайн'),
  type: z.enum(['INTERNATIONAL', 'NATIONAL', 'ECOLOGICAL', 'YOUTH', 'URBAN', 'ONLINE']),
  genre: z.array(z.string().trim().min(1).max(50)).min(1, 'Выберите хотя бы один жанр').max(10),
  isOnline: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  website: link,
}

type Dates = { startDate: string; endDate: string | null; deadline: string | null }
const endAfterStart = (v: Dates) => !v.endDate || v.endDate >= v.startDate
const deadlineBeforeEnd = (v: Dates) => !v.deadline || v.deadline <= (v.endDate || v.startDate)
const END_MESSAGE = 'Фестиваль не может закончиться раньше, чем начался'
const DEADLINE_MESSAGE = 'Дедлайн заявок должен быть до конца фестиваля'

export const festivalCreateSchema = z.object(mainFields)
  .refine(endAfterStart, END_MESSAGE).refine(deadlineBeforeEnd, DEADLINE_MESSAGE)

export const festivalUpdateSchema = z.object({
  ...mainFields,
  coverImage: link,
  // Версия, которую открыли в редакторе: чужие правки не затираются молча
  updatedAt: z.string(),
  schedule: z.array(z.object({
    date: day('Укажите дату события в программе'),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Укажите время события в программе'),
    title: text(300, 'Укажите название события в программе'),
    description: optional(2000),
    venue: optional(200),
    type: z.enum(['screening', 'ceremony', 'masterclass', 'pitching', 'discussion', 'networking', 'organization']).nullish(),
  })).max(300),
  jury: z.array(z.object({
    name: text(150, 'Укажите имя члена жюри'),
    role: text(150, 'Укажите роль члена жюри'),
    country: optional(100),
    bio: optional(2000),
    photo: link,
  })).max(50),
  films: z.array(z.object({
    // Есть id — фильм уже в каталоге, нет — будет создан
    filmId: z.string().max(100).nullish(),
    title: text(300, 'Укажите название фильма'),
    director: text(200, 'Укажите режиссёра фильма'),
    year: z.coerce.number().int().min(1895, 'Проверьте год фильма').max(2100, 'Проверьте год фильма'),
    country: optional(200),
    synopsis: optional(3000),
    poster: link,
    trailer: link,
    section: optional(150),
    award: optional(200),
  })).max(200),
}).refine(endAfterStart, END_MESSAGE).refine(deadlineBeforeEnd, DEADLINE_MESSAGE)

// Админ правит любой фестиваль, организатор — только созданный им
export function canEditFestival(user: { id: string; role: string } | undefined, festival: { createdById: string | null }) {
  if (!user) return false
  return user.role === 'ADMIN' || (user.role === 'ORGANIZER' && festival.createdById === user.id)
}

export function festivalImageFolder(festivalId: string) {
  return `festivals/${festivalId}/`
}

// Путь картинки в публичном бакете, если она загружена в редакторе этого фестиваля
export function festivalImagePath(url: string | null, festivalId: string) {
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')}/storage/v1/object/public/${PUBLIC_BUCKET}/`
  const path = url?.startsWith(prefix) ? url.slice(prefix.length) : null
  return path && path.startsWith(festivalImageFolder(festivalId)) && !path.includes('..') ? path : null
}

export function revalidateFestivalPages(slug: string) {
  for (const path of ['/', '/festivals', `/festivals/${slug}`, '/schedule', '/films']) revalidatePath(path)
}
