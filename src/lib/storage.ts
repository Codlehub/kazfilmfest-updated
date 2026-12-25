// src/lib/storage.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Публичный бакет: постеры, QR для оплаты, аватары
export const PUBLIC_BUCKET = 'applications'
// Приватный бакет: файлы заявок, вложения переписки и субтитры заявок.
// Браузер получает их только через /api/files после проверки прав
export const PRIVATE_BUCKET = 'private-files'

const FILES_ROUTE = '/api/files/'

let admin: SupabaseClient | null = null

// Клиент с ключом service_role, только для сервера
export function storageAdmin() {
  admin ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return admin.storage
}

// Адрес приватного файла: его хранит база и открывает браузер
export function privateFileUrl(path: string) {
  return FILES_ROUTE + path
}

export function isSafePath(path: string) {
  return path.split('/').every(segment => segment !== '' && segment !== '.' && segment !== '..')
}

export function privatePathFromUrl(url: string) {
  if (!url.startsWith(FILES_ROUTE)) return null
  const path = url.slice(FILES_ROUTE.length)
  return isSafePath(path) ? path : null
}

// Файл лежит в папке этого пользователя: applications/<id>/… или messages/<id>/…
export function isOwnPrivateFile(url: string, folder: 'applications' | 'messages', userId: string) {
  return !!privatePathFromUrl(url)?.startsWith(`${folder}/${userId}/`)
}
