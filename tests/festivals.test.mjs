import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, application, day, db, festival, signedIn, storedFiles, unique } from './support/client.mjs'

after(() => db.$disconnect())

const main = (extra = {}) => ({
  name: `Редактор ${unique()}`, nameKz: '', description: 'Описание', city: 'Шымкент', startDate: day(40), endDate: day(44), deadline: day(20),
  type: 'YOUTH', genre: ['Анимация'], website: 'https://test.kz', isOnline: false, isFeatured: false, ...extra,
})
const full = (extra = {}) => ({ ...main(), coverImage: '', schedule: [], jury: [], films: [], ...extra })
const film = (extra = {}) => ({ title: `Фильм ${unique()}`, director: 'Режиссёр', year: 2026, country: 'Казахстан', synopsis: '', poster: '', trailer: '', section: 'Конкурс', award: '', ...extra })
const event = { date: day(40), time: '18:00', title: 'Открытие', description: '', venue: 'Арман', type: 'ceremony' }

async function created(organizer, extra) {
  const { status, json } = await organizer.post('/api/festivals', main(extra))
  assert.equal(status, 201, json?.error)
  return { ...json.festival, url: `/api/festivals/${json.festival.id}` }
}
const image = (visitor, url, type = 'image/jpeg', size = 20) => {
  const form = new FormData()
  form.append('image', new File([new Uint8Array(size)], 'x', { type }))
  return visitor.post(`${url}/image`, form)
}

test('создавать фестивали могут только организатор и админ', async () => {
  const [user, organizer] = await Promise.all([signedIn(), signedIn('ORGANIZER')])
  assert.equal((await new Visitor().post('/api/festivals', main())).status, 401)
  assert.equal((await user.post('/api/festivals', main())).status, 403)
  const f = await created(organizer, { isFeatured: true })
  assert.equal(f.isFeatured, false, 'отметку «главный» ставит только админ')
})

test('неверные данные не сохраняются', async () => {
  const organizer = await signedIn('ORGANIZER')
  for (const [name, wrong] of Object.entries({
    'конец раньше начала': { endDate: day(30) }, 'дедлайн после конца': { deadline: day(60) }, 'нет жанра': { genre: [] },
    'нет даты': { startDate: '' }, 'ссылка javascript:': { website: 'javascript:alert(1)' },
  })) assert.equal((await organizer.post('/api/festivals', main(wrong))).status, 400, name)

  const f = await created(organizer)
  for (const [name, wrong] of Object.entries({
    'время 25:00': { schedule: [{ ...event, time: '25:00' }] }, 'трейлер javascript:': { films: [film({ trailer: 'javascript:1' })] },
    'обложка data:': { coverImage: 'data:image/svg+xml,x' },
  })) assert.equal((await organizer.put(f.url, full({ updatedAt: f.updatedAt, ...wrong }))).status, 400, name)
})

test('править и удалять можно только свой фестиваль', async () => {
  const [owner, stranger, user, admin] = await Promise.all([signedIn('ORGANIZER'), signedIn('ORGANIZER'), signedIn(), signedIn('ADMIN')])
  const f = await created(owner)
  const save = (visitor, updatedAt = f.updatedAt) => visitor.put(f.url, full({ updatedAt }))
  assert.equal((await save(new Visitor())).status, 401)
  assert.equal((await save(user)).status, 403)
  assert.equal((await save(stranger)).status, 403)
  assert.equal((await stranger.delete(f.url)).status, 403)
  assert.equal((await image(stranger, f.url)).status, 403)
  const saved = await save(owner)
  assert.equal(saved.status, 200)
  assert.equal((await save(admin, saved.json.festival.updatedAt)).status, 200)
})

test('программа, жюри и фильмы сохраняются и сразу видны на странице', async () => {
  const organizer = await signedIn('ORGANIZER')
  const f = await created(organizer)
  const page = `/festivals/${f.slug}`
  assert.equal((await new Visitor().get(page)).status, 200)
  const cover = (await image(organizer, f.url)).json.url
  const jury = ['Первый', 'Второй', 'Третий'].map(name => ({ name, role: 'Член жюри', country: '', bio: '', photo: '' }))
  const { status, json } = await organizer.put(f.url, full({ updatedAt: f.updatedAt, coverImage: cover, schedule: [event], jury, films: [film({ title: 'Наш фильм <i>' })] }))
  assert.equal(status, 200, json?.error)
  assert.deepEqual(json.festival.jury.map(j => j.name), ['Первый', 'Второй', 'Третий'])

  const { text } = await new Visitor().get(page)
  for (const part of [cover, 'Открытие', 'Третий', 'Наш фильм &lt;i&gt;']) assert.ok(text.includes(part), part)
  assert.ok(!text.includes('Наш фильм <i>'), 'разметка в названии экранирована')
})

test('две одновременные правки: сохраняется одна, вторая узнаёт о конфликте', async () => {
  const organizer = await signedIn('ORGANIZER')
  const f = await created(organizer)
  const saves = await Promise.all([1, 2, 3].map(() => organizer.put(f.url, full({ updatedAt: f.updatedAt, schedule: [event, event] }))))
  assert.deepEqual(saves.map(r => r.status).sort(), [200, 409, 409])
  assert.equal(await db.scheduleItem.count({ where: { festivalId: f.id } }), 2, 'программа не задвоилась')
})

test('картинки: только JPG, PNG и WebP до 4 МБ, старая удаляется', async () => {
  const organizer = await signedIn('ORGANIZER')
  const f = await created(organizer)
  assert.equal((await image(organizer, f.url, 'image/svg+xml')).status, 400)
  assert.equal((await image(organizer, f.url, 'image/png', 4 * 1024 * 1024 + 1)).status, 400)
  const cover = (await image(organizer, f.url)).json.url
  const stored = async () => (await storedFiles('applications')).filter(name => name.includes(f.id)).length
  const saved = await organizer.put(f.url, full({ updatedAt: f.updatedAt, coverImage: cover }))
  assert.equal(await stored(), 1)
  await organizer.put(f.url, full({ updatedAt: saved.json.festival.updatedAt, coverImage: '' }))
  assert.equal(await stored(), 0)
})

test('фестиваль с заявками удалить нельзя, пустой можно', async () => {
  const organizer = await signedIn('ORGANIZER')
  const [busy, empty] = [await created(organizer), await created(organizer)]
  assert.equal((await new Visitor().post('/api/applications', application(busy.id))).status, 200)
  assert.equal((await organizer.delete(busy.url)).status, 409)
  assert.equal((await organizer.delete(empty.url)).status, 200)
  assert.equal((await new Visitor().get(`/festivals/${empty.slug}`)).status, 404)
})

test('перенос дедлайна открывает и закрывает приём', async () => {
  const organizer = await signedIn('ORGANIZER')
  let { url, id, updatedAt } = await created(organizer)
  for (const [deadline, expected] of [[-1, 400], [5, 200], [-1, 400]]) {
    const { json } = await organizer.put(url, full({ updatedAt, deadline: day(deadline) }))
    updatedAt = json.festival.updatedAt
    assert.equal((await new Visitor().post('/api/applications', application(id))).status, expected, `дедлайн ${deadline}`)
  }
})

test('кнопки на странице фестиваля', async () => {
  const cases = [
    ['приём открыт', { deadline: 1 }, { apply: true, tickets: true, text: '1 день до дедлайна заявок' }],
    ['последний день', { deadline: 0 }, { apply: true, tickets: true, text: 'Последний день подачи заявок' }],
    ['дедлайн прошёл', { deadline: -1 }, { apply: false, tickets: true, text: 'Приём заявок закрыт' }],
    ['фестиваль прошёл', { start: -10, end: -5 }, { apply: false, tickets: false, text: 'Заявки и билеты закрыты' }],
  ]
  for (const [name, dates, expected] of cases) {
    const { text } = await new Visitor().get(`/festivals/${(await festival(dates)).slug}`)
    assert.equal(text.includes('/apply?festival='), expected.apply, `${name}: заявка`)
    assert.equal(text.includes('/tickets?festival='), expected.tickets, `${name}: билет`)
    assert.ok(text.includes(expected.text), `${name}: текст`)
  }
})
