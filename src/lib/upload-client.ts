// src/lib/upload-client.ts
// Загрузка в приватное хранилище. Сервер выдаёт подписанную ссылку, и файл
// уходит прямо в Supabase: без публичного ключа и без лимита Vercel 4,5 МБ на запрос
export type UploadKind = 'application' | 'message'

export async function uploadPrivateFile(kind: UploadKind, file: Blob, fileName: string) {
  // iOS присылает тип с параметрами: «video/mp4; codecs=avc1»
  const contentType = (file.type || 'application/octet-stream').split(';')[0].trim()

  const res = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, fileName, contentType, size: file.size }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Не удалось подготовить загрузку')

  const upload = await fetch(data.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType, 'x-upsert': 'false' },
    body: file,
  })
  if (!upload.ok) {
    const err = await upload.json().catch(() => ({}))
    throw new Error(err.message || `Ошибка загрузки: ${upload.status}`)
  }

  return { url: data.fileUrl as string, fileName, fileType: contentType }
}
