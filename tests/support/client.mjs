// Общие помощники тестов: база, посетитель с cookie, письма и файлы
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const { TEST_SITE: SITE, TEST_STORAGE, TEST_MAIL, DATABASE_URL } = process.env
if (!SITE || !['localhost', '127.0.0.1', '[::1]'].includes(new URL(DATABASE_URL).hostname)) {
  throw new Error('Тесты запускаются командой npm test: она поднимает отдельную базу')
}

export const db = new PrismaClient()
export const unique = () => randomUUID().slice(0, 8)

let visitors = 0
const ipBase = Array.from({ length: 2 }, () => Math.floor(Math.random() * 250)).join('.')

// Посетитель сайта: свои cookie и свой IP, чтобы лимиты запросов разных тестов не складывались
export class Visitor {
  cookies = {}
  ip = `10.${ipBase}.${++visitors}`

  async request(method, path, body) {
    const isJson = body && !(body instanceof FormData) && !(body instanceof URLSearchParams)
    const res = await fetch(path.startsWith('http') ? path : SITE + path, {
      method,
      redirect: 'manual',
      headers: {
        cookie: Object.entries(this.cookies).map(c => c.join('=')).join('; '),
        'x-forwarded-for': this.ip,
        ...(isJson && { 'content-type': 'application/json' }),
      },
      body: isJson ? JSON.stringify(body) : body,
    })
    for (const cookie of res.headers.getSetCookie()) {
      const [name, ...value] = cookie.split(';')[0].split('=')
      this.cookies[name] = value.join('=')
    }
    // React разделяет соседние куски текста комментариями, а Intl ставит неразрывные пробелы
    const text = (await res.text()).replaceAll('<!-- -->', '').replace(/[\u00a0\u202f]/g, ' ')
    let json
    try { json = JSON.parse(text) } catch {}
    return { status: res.status, headers: res.headers, text, json }
  }

  get = path => this.request('GET', path)
  post = (path, body = {}) => this.request('POST', path, body)
  put = (path, body) => this.request('PUT', path, body)
  patch = (path, body) => this.request('PATCH', path, body)
  delete = path => this.request('DELETE', path)

  // Возвращает email вошедшего или null
  async login(email, password) {
    const { json } = await this.get('/api/auth/csrf')
    await this.post('/api/auth/callback/credentials', new URLSearchParams({ csrfToken: json.csrfToken, email, password, json: 'true' }))
    return (await this.get('/api/auth/session')).json?.user?.email ?? null
  }

  // Файл в приватное хранилище: подписанная ссылка и загрузка, как в браузере
  async upload(kind, contentType, content) {
    const { status, json } = await this.post('/api/uploads', { kind, fileName: 'file', contentType, size: content.length })
    if (status !== 200) throw new Error(`upload: ${status} ${json?.error}`)
    const put = await fetch(json.uploadUrl, { method: 'PUT', headers: { 'content-type': contentType }, body: content })
    if (!put.ok) throw new Error(`хранилище: ${put.status}`)
    return json.fileUrl
  }
}

// Вошедший пользователь с нужной ролью
export async function signedIn(role = 'USER') {
  const password = randomUUID()
  const user = await db.user.create({
    data: { name: `Тест ${role}`, email: `${role.toLowerCase()}-${unique()}@example.com`, password: await bcrypt.hash(password, 4), role },
  })
  const visitor = new Visitor()
  if (await visitor.login(user.email, password) !== user.email) throw new Error('Вход не удался')
  return Object.assign(visitor, { id: user.id, email: user.email, password })
}

// День по казахстанскому календарю: 0 — сегодня, -1 — вчера
export const day = offset => new Date(Date.now() + (5 + offset * 24) * 3_600_000).toISOString().slice(0, 10)

export async function festival({ start = 40, end = 44, deadline = null, ...rest } = {}) {
  const startDate = new Date(day(start))
  return db.festival.create({
    data: {
      slug: `test-${unique()}`, name: `Тест ${unique()}`, description: 'Описание', city: 'Алматы', lat: 43.2, lng: 76.9, type: 'YOUTH', genre: ['Анимация'],
      month: startDate.getUTCMonth() + 1, startDate, endDate: new Date(day(end)), deadline: deadline === null ? null : new Date(day(deadline)),
      ...rest,
    },
  })
}

export const application = (festivalId, extra = {}) =>
  ({ name: 'Заявитель', email: `applicant-${unique()}@example.com`, festivalId, type: 'DIRECTOR', acceptPrivacy: true, ...extra })

export const mailsTo = async email => (await (await fetch(TEST_MAIL)).json()).filter(m => m.to === email)

export const storedFiles = async bucket => (await (await fetch(`${TEST_STORAGE}/__state`)).json())[bucket]
