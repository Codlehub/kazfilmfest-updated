// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Фестиваль считается прошедшим на следующий день после даты окончания
export function isFestivalPast(f: { startDate?: Date | string | null; endDate?: Date | string | null }): boolean {
  const last = f.endDate ?? f.startDate
  if (!last) return false
  return new Date(last).getTime() + 24 * 60 * 60 * 1000 < Date.now()
}

const DAY_MS = 24 * 60 * 60 * 1000
const KZ_OFFSET_MS = 5 * 60 * 60 * 1000 // Казахстан, UTC+5

// Сколько дней до дедлайна по казахстанскому календарю: 0 — сегодня последний день, меньше 0 — приём закрыт.
// Дедлайн хранится как день, поэтому заявки идут до 23:59 этого дня по времени Астаны
export function daysToDeadline(deadline: Date | string): number {
  return Math.floor(new Date(deadline).getTime() / DAY_MS) - Math.floor((Date.now() + KZ_OFFSET_MS) / DAY_MS)
}

// Единое правило для формы, страниц и сервера: фестиваль не прошёл и дедлайн, если он указан, не наступил
export function acceptsApplications(f: { startDate?: Date | string | null; endDate?: Date | string | null; deadline?: Date | string | null }): boolean {
  return !isFestivalPast(f) && (!f.deadline || daysToDeadline(f.deadline) >= 0)
}

// «Последний день подачи заявок», «1 день до дедлайна заявок», «5 дней до дедлайна заявок»
export function deadlineLabel(days: number): string {
  if (days <= 0) return 'Последний день подачи заявок'
  const word = { one: 'день', few: 'дня' }[new Intl.PluralRules('ru').select(days) as 'one' | 'few'] ?? 'дней'
  return `${days} ${word} до дедлайна заявок`
}

// Сначала ближайшие будущие фестивали, затем прошедшие от недавних к старым
export function sortFestivals<T extends { startDate?: Date | string | null; endDate?: Date | string | null }>(list: T[]): T[] {
  const time = (f: T) => f.startDate ? new Date(f.startDate).getTime() : Infinity
  return [...list].sort((a, b) => {
    const pastA = isFestivalPast(a), pastB = isFestivalPast(b)
    if (pastA !== pastB) return pastA ? 1 : -1
    return pastA ? time(b) - time(a) : time(a) - time(b)
  })
}

export function daysUntil(date: Date | string): number {
  const target = new Date(date)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function formatDate(date: Date | string, locale = 'ru-RU'): string {
  return new Date(date).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatDateShort(date: Date | string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}

export const MONTHS_RU = [
  '', 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
]

export const CITIES = ['Все города', 'Алматы', 'Астана', 'Шымкент', 'Атырау']

export const GENRES = [
  'Все жанры', 'Авторское', 'Документальное', 'Анимация',
  'Короткометражное', 'Экология', 'Молодёжное', 'Исторический'
]

export function generateTicketId(): string {
  return `KFF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export function generateApplicationId(): string {
  // Одного времени мало: у двух заявок в одну миллисекунду номер совпал бы, и вторая не сохранилась бы
  return `APP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}
