import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Visitor, db, festival, mailsTo, signedIn, unique } from './support/client.mjs'

after(() => db.$disconnect())

test('регистрация: нужны согласие и пароль от 8 символов', async () => {
  const visitor = new Visitor()
  const email = `reg-${unique()}@example.com`, password = randomUUID()
  const register = data => visitor.post('/api/auth/register', { name: 'Новый', email, password, acceptTerms: true, ...data })

  assert.equal((await register({ acceptTerms: false })).status, 400)
  assert.equal((await register({ password: '123' })).status, 400)
  assert.equal((await register({})).status, 200)
  assert.equal((await register({})).status, 400, 'тот же email второй раз')

  const user = await db.user.findUnique({ where: { email } })
  assert.ok(user.termsAcceptedAt, 'дата согласия сохранена')
  assert.notEqual(user.password, password, 'пароль хранится хэшем')
  assert.equal(await visitor.login(email, password), email)
})

test('роль при регистрации задать нельзя', async () => {
  const email = `role-${unique()}@example.com`
  await new Visitor().post('/api/auth/register', { name: 'X', email, password: randomUUID(), acceptTerms: true, role: 'ADMIN' })
  assert.equal((await db.user.findUnique({ where: { email } })).role, 'USER')
})

test('после 10 неверных паролей вход блокируется даже с верным', async () => {
  const user = await signedIn()
  const attacker = new Visitor()
  for (let i = 0; i < 10; i++) assert.equal(await attacker.login(user.email, `wrong-${i}`), null)
  assert.equal(await attacker.login(user.email, user.password), null)
})

test('восстановление пароля по письму', async () => {
  const user = await signedIn()
  await db.user.update({ where: { id: user.id }, data: { name: 'Имя <b>' } })
  const visitor = new Visitor()
  const password = randomUUID()
  const reset = (token, value = password) => visitor.post('/api/auth/reset-password', { token, password: value }).then(r => r.status)

  assert.equal((await visitor.post('/api/auth/forgot-password', { email: 'nobody@example.com' })).status, 200, 'не выдаёт, есть ли аккаунт')
  assert.equal((await mailsTo('nobody@example.com')).length, 0)

  assert.equal((await visitor.post('/api/auth/forgot-password', { email: user.email })).status, 200)
  const [mail] = await mailsTo(user.email)
  assert.equal(mail.subject, 'Восстановление пароля')
  assert.ok(mail.html.includes('Имя &lt;b&gt;'), 'имя в письме экранировано')
  const token = new URL(mail.text.match(/http\S+\/auth\/reset\?token=\S+/)[0]).searchParams.get('token')

  const [id, expires, signature] = token.split('.')
  assert.equal(await reset(token, '123'), 400, 'короткий пароль')
  assert.equal(await reset([id, Number(expires) + 3_600_000, signature].join('.')), 400, 'срок продлён без подписи')
  assert.equal(await reset(token), 200)
  assert.equal(await reset(token), 400, 'ссылка срабатывает один раз')
  assert.equal(await new Visitor().login(user.email, user.password), null, 'старый пароль не подходит')
  assert.equal(await new Visitor().login(user.email, password), user.email)
})

test('смена email требует текущий пароль', async () => {
  const user = await signedIn()
  const email = `new-${unique()}@example.com`
  assert.equal((await user.patch('/api/settings/email', { email })).status, 400)
  assert.equal((await user.patch('/api/settings/email', { email, currentPassword: 'wrong-pass' })).status, 400)
  assert.equal((await user.patch('/api/settings/email', { email, currentPassword: user.password })).status, 200)
})

test('удаление аккаунта: без билетов — полностью, с билетом — обезличивание', async () => {
  const plain = await signedIn()
  assert.equal((await plain.delete('/api/settings/delete-account')).json.mode, 'deleted')
  assert.equal(await db.user.count({ where: { id: plain.id } }), 0)

  const buyer = await signedIn()
  const { json } = await buyer.post('/api/tickets', { festivalId: (await festival()).id, type: 'ONLINE', acceptOffer: true })
  assert.equal((await buyer.delete('/api/settings/delete-account')).json.mode, 'anonymized')
  const user = await db.user.findUnique({ where: { id: buyer.id } })
  assert.ok(user.email.endsWith('@deleted.invalid'))
  assert.equal(user.name, 'Удалённый пользователь')
  assert.equal(await db.ticket.count({ where: { id: json.ticket.id } }), 1, 'билет остался у фестиваля')
  assert.equal(await new Visitor().login(buyer.email, buyer.password), null)
})
