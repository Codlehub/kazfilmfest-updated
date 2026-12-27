import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, application, db, festival, mailsTo, signedIn, storedFiles } from './support/client.mjs'

after(() => db.$disconnect())
const URL = '/api/applications'

test('приём закрывается после дедлайна для всех типов заявок', async () => {
  const closed = await festival({ deadline: -1 })
  for (const type of ['DIRECTOR', 'TEAM', 'AUDIENCE', 'ONLINE', 'PRESS', 'SPONSOR', 'CREATOR']) {
    const { status, json } = await new Visitor().post(URL, application(closed.id, { type }))
    assert.equal(status, 400, type)
    assert.match(json.error, /^Приём заявок закрыт\. Дедлайн был /)
  }
  assert.equal(await db.application.count({ where: { festivalId: closed.id } }), 0)
})

test('в день дедлайна, до него и без дедлайна заявка принимается', async () => {
  for (const deadline of [0, 1, null]) {
    const { status } = await new Visitor().post(URL, application((await festival({ deadline })).id))
    assert.equal(status, 200, `дедлайн: ${deadline}`)
  }
})

test('на прошедший и несуществующий фестиваль заявка не принимается', async () => {
  const past = await festival({ start: -10, end: -5 })
  assert.equal((await new Visitor().post(URL, application(past.id))).json.error, 'Фестиваль уже прошёл, заявки не принимаются')
  assert.equal((await new Visitor().post(URL, application('nope'))).status, 400)
})

test('без согласия на обработку данных заявка не принимается', async () => {
  const f = await festival()
  assert.equal((await new Visitor().post(URL, application(f.id, { acceptPrivacy: false }))).status, 400)
  const { json } = await new Visitor().post(URL, application(f.id))
  const saved = await db.application.findUnique({ where: { id: json.id } })
  assert.ok(Date.parse(saved.metadata.privacyAcceptedAt), 'дата согласия сохранена')
})

test('одновременные заявки получают разные номера', async () => {
  const f = await festival()
  const results = await Promise.all(Array.from({ length: 15 }, () => new Visitor().post(URL, application(f.id))))
  assert.deepEqual(results.map(r => r.status), Array(15).fill(200))
  assert.equal(await db.application.count({ where: { festivalId: f.id } }), 15)
})

test('письма о заявке уходят на адрес аккаунта, а не из формы', async () => {
  const [user, admin, f] = await Promise.all([signedIn(), signedIn('ADMIN'), festival()])
  const form = application(f.id)
  const { json } = await user.post(URL, form)
  assert.deepEqual((await mailsTo(user.email)).map(m => m.subject), ['Заявка принята'])
  assert.equal((await mailsTo(form.email)).length, 0)

  const decide = (visitor, status) => visitor.patch('/api/admin/applications', { id: json.id, status }).then(r => r.status)
  assert.equal(await decide(user, 'APPROVED'), 403, 'автор не может одобрить сам')
  assert.equal(await decide(admin, 'APPROVED'), 200)
  assert.equal((await mailsTo(user.email)).at(-1).subject, 'Заявка одобрена')

  await db.user.update({ where: { id: user.id }, data: { notifApplications: false } })
  assert.equal(await decide(admin, 'REJECTED'), 200)
  assert.equal((await mailsTo(user.email)).length, 2, 'уведомления выключены — письма нет')
})

test('прикрепить можно только свой файл', async () => {
  const [author, other, f] = await Promise.all([signedIn(), signedIn(), festival()])
  const file = await author.upload('application', 'video/mp4', 'FILM')
  const send = (visitor, url) => visitor.post(URL, application(f.id, { fileUrls: [url] })).then(r => r.status)
  assert.equal(await send(new Visitor(), file), 400, 'без входа')
  assert.equal(await send(other, file), 400, 'чужой файл')
  assert.equal(await send(author, 'https://evil.example/x.mp4'), 400, 'чужой сайт')
  assert.equal(await send(author, file), 200)
})

test('отзыв заявки: только автор, только до рассмотрения, файл удаляется последним', async () => {
  const [author, other, f] = await Promise.all([signedIn(), signedIn(), festival()])
  const file = await author.upload('application', 'video/mp4', 'FILM')
  const stored = async () => (await storedFiles('private-files')).includes(file.replace('/api/files/', ''))
  const create = async () => (await author.post(URL, application(f.id, { fileUrls: [file] }))).json.id
  const [a, b] = [await create(), await create()]
  const withdraw = (visitor, id) => visitor.delete(`${URL}?id=${id}`).then(r => r.status)

  assert.equal(await withdraw(new Visitor(), a), 401)
  assert.equal(await withdraw(other, a), 404)
  assert.equal(await withdraw(author, a), 200)
  assert.equal(await stored(), true, 'файл ещё нужен второй заявке')
  await db.application.update({ where: { id: b }, data: { status: 'REVIEWING' } })
  assert.equal(await withdraw(author, b), 409)
  await db.application.update({ where: { id: b }, data: { status: 'PENDING' } })
  assert.equal(await withdraw(author, b), 200)
  assert.equal(await stored(), false)
})
