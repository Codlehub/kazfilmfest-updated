import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { Visitor, db, signedIn } from './support/client.mjs'

after(() => db.$disconnect())

test('файл заявки открывают автор и админ, больше никто', async () => {
  const [author, other, admin] = await Promise.all([signedIn(), signedIn(), signedIn('ADMIN')])
  const file = await author.upload('application', 'video/mp4', 'FILM')
  assert.ok(file.startsWith(`/api/files/applications/${author.id}/`))

  const opened = await author.get(file)
  assert.equal(opened.status, 302)
  assert.equal(await (await fetch(opened.headers.get('location'))).text(), 'FILM')
  assert.equal((await admin.get(file)).status, 302)
  assert.equal((await other.get(file)).status, 403)
  assert.equal((await new Visitor().get(file)).status, 401)
})

test('вложение переписки открывают только её участники', async () => {
  const [sender, recipient, outsider] = await Promise.all([signedIn(), signedIn(), signedIn()])
  const fileUrl = await sender.upload('message', 'application/pdf', 'PDF')
  const message = url => sender.post('/api/messages', { creatorId: recipient.id, fileUrl: url, fileName: 'doc.pdf', fileType: 'application/pdf' })
  assert.equal((await message('https://evil.example/x.pdf')).status, 400)
  assert.equal((await message(fileUrl)).status, 200)
  assert.equal((await recipient.get(fileUrl)).status, 302)
  assert.equal((await outsider.get(fileUrl)).status, 403)
})

test('ссылку на загрузку получают только вошедшие и только для разрешённых файлов', async () => {
  const user = await signedIn()
  const ask = (visitor, extra) => visitor.post('/api/uploads', { kind: 'application', fileName: 'a', contentType: 'video/mp4', size: 5, ...extra }).then(r => r.status)
  assert.equal(await ask(new Visitor()), 401)
  assert.equal(await ask(user, { contentType: 'text/html' }), 400)
  assert.equal(await ask(user, { size: 60_000_000 }), 400)
})

test('SVG вместо аватара не принимается', async () => {
  const form = new FormData()
  form.append('avatar', new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], 'x.svg', { type: 'image/svg+xml' }))
  assert.equal((await (await signedIn()).post('/api/profile/avatar', form)).status, 400)
})
