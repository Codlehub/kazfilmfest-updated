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
  return `APP-${Date.now().toString(36).toUpperCase()}`
}
