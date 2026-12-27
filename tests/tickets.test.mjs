import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, db, festival, mailsTo, signedIn } from './support/client.mjs'

after(() => db.$disconnect())
const URL = '/api/tickets'
const order = (festivalId, type = 'STANDARD') => ({ festivalId, type, acceptOffer: true })

test('бронь, подтверждение оплаты и билет с QR', async () => {
  const [buyer, admin, f] = await Promise.all([signedIn(), signedIn('ADMIN'), festival({ deadline: -1 })])
  const { status, json } = await buyer.post(URL, { ...order(f.id, 'VIP'), price: 1 })
  assert.equal(status, 200, 'билеты продаются и после дедлайна заявок')
  const { id } = json.ticket
  assert.equal(json.ticket.status, 'PENDING')
  assert.equal(json.ticket.price, 15000, 'цену задаёт сервер, а не форма')
  assert.equal(json.ticket.festivalId, f.id)

  const qr = async () => (await buyer.get(URL)).json.tickets.find(t => t.id === id).qrCode
  assert.equal(json.ticket.qrCode, null, 'до оплаты QR не отдаётся')
  assert.equal(await qr(), null)
  const [booked] = await mailsTo(buyer.email)
  assert.equal(booked.subject, 'Билет забронирован')
  assert.ok(booked.text.includes(id))
  assert.equal(booked.attachments.length, 0)

  const pay = visitor => visitor.patch('/api/admin/tickets', { id, status: 'PAID' }).then(r => r.status)
  assert.equal(await pay(buyer), 403, 'покупатель не может подтвердить оплату сам')
  assert.equal(await pay(new Visitor()), 403)
  assert.equal(await pay(admin), 200)
  assert.match(await qr(), /^data:image\/png/)
  const paid = (await mailsTo(buyer.email)).at(-1)
  assert.equal(paid.subject, 'Оплата подтверждена — ваш билет')
  assert.equal(paid.attachments[0].type, 'image/png')
})

test('когда билет не продаётся', async () => {
  const [buyer, f, past] = await Promise.all([signedIn(), festival(), festival({ start: -10, end: -5 })])
  const buy = (visitor, body) => visitor.post(URL, body).then(r => r.status)
  assert.equal(await buy(new Visitor(), order(f.id)), 401, 'без входа')
  assert.equal(await buy(buyer, { ...order(f.id), acceptOffer: false }), 400, 'без согласия с офертой')
  assert.equal(await buy(buyer, order(past.id)), 400, 'фестиваль прошёл')
  assert.equal(await buy(buyer, order('nope')), 404)
  assert.equal(await buy(buyer, order(f.id, 'PRESS')), 403, 'бесплатный пресс-билет без аккредитации')
  assert.equal(await db.ticket.count({ where: { userId: buyer.id } }), 0)
})

test('пресса получает бесплатный билет сразу', async () => {
  const [press, f] = await Promise.all([signedIn('PRESS'), festival()])
  const { ticket } = (await press.post(URL, order(f.id, 'PRESS'))).json
  assert.equal(ticket.status, 'PAID')
  assert.equal(ticket.price, 0)
})

test('чужих билетов не видно', async () => {
  const [buyer, other, f] = await Promise.all([signedIn(), signedIn(), festival()])
  await buyer.post(URL, order(f.id))
  assert.deepEqual((await other.get(URL)).json.tickets, [])
  assert.equal((await other.get('/api/admin/tickets')).status, 403)
})
