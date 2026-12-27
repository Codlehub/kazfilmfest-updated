import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, db, signedIn } from './support/client.mjs'

after(() => db.$disconnect())
const visitor = new Visitor()

test('публичные страницы открываются', async () => {
  const paths = ['/', '/festivals', '/festivals/eurasia-iff', '/films', '/map', '/archive', '/schedule', '/online', '/apply', '/tickets', '/creators',
    '/industry', '/news', '/sponsors', '/search', '/privacy', '/terms', '/offer', '/auth/login', '/auth/register', '/auth/forgot']
  for (const path of paths) assert.equal((await visitor.get(path)).status, 200, path)
  const missing = await visitor.get('/no-such-page')
  assert.equal(missing.status, 404)
  assert.ok(missing.text.includes('Страница не найдена'))
})

test('админка и редактор закрыты для посторонних', async () => {
  const user = await signedIn()
  for (const path of ['/api/admin/applications', '/api/admin/tickets', '/api/admin/stats', '/api/admin/storage']) {
    assert.ok([401, 403].includes((await visitor.get(path)).status), `${path} без входа`)
    assert.equal((await user.get(path)).status, 403, `${path} обычному пользователю`)
  }
  const editor = await visitor.get('/organizer/festivals/x')
  assert.equal(editor.status, 307)
  assert.ok(editor.headers.get('location').includes('/auth/login'))
})

test('заголовки безопасности, robots и карта сайта', async () => {
  const home = await visitor.get('/')
  assert.equal(home.headers.get('x-frame-options'), 'SAMEORIGIN')
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff')
  assert.match((await visitor.get('/robots.txt')).text, /^Disallow: \/api\//m)
  const sitemap = (await visitor.get('/sitemap.xml')).text
  for (const path of ['/festivals/eurasia-iff', '/privacy', '/terms', '/offer']) assert.ok(sitemap.includes(`${path}</loc>`), path)
})

test('цены в оферте совпадают с ценами билетов', async () => {
  const { TICKET_PRICES } = await import('../src/lib/tickets.ts')
  const { text } = await visitor.get('/offer')
  for (const price of Object.values(TICKET_PRICES).filter(Boolean)) assert.ok(text.includes(`${price.toLocaleString('ru-RU').replace(/\s/g, ' ')} ₸`), String(price))
})

test('email зрителей не попадает в комментарии', async () => {
  const user = await signedIn()
  assert.equal((await user.post('/api/comments', { streamId: '3', text: 'Тест' })).status, 200)
  const { json, text } = await visitor.get('/api/comments?streamId=3')
  assert.deepEqual(Object.keys(json[0].user), ['name'])
  assert.ok(!text.includes(user.email))
})

test('AI-чат: свой системный промпт запрещён, число запросов ограничено', async () => {
  const guest = new Visitor()
  const ask = role => guest.post('/api/chat', { messages: [{ role, content: 'Привет' }] }).then(r => r.status)
  assert.equal(await ask('system'), 400)
  const statuses = []
  for (let i = 0; i < 21; i++) statuses.push(await ask('user'))
  assert.equal(statuses[0], 200)
  assert.equal(statuses.at(-1), 429)
})

test('субтитры не ходят по чужим адресам', async () => {
  const user = await signedIn()
  const { status } = await user.post('/api/subtitles/generate', { videoUrl: 'http://169.254.169.254/latest/meta-data', entityType: 'film', entityId: 'x' })
  assert.equal(status, 400)
})

test('оценка фильма: от 1 до 5', async () => {
  const user = await signedIn()
  const { id } = await db.film.findFirst()
  assert.equal((await user.post('/api/ratings', { filmId: id, score: 9 })).status, 400)
  assert.equal((await user.post('/api/ratings', { filmId: id, score: 4 })).status, 200)
  assert.equal((await user.get('/api/ratings')).json.ratings[id], 4)
})
