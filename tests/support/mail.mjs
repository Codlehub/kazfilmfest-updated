// Почтовый сервер-заглушка: принимает письма сайта по SMTP и отдаёт их тестам по HTTP
import http from 'node:http'
import { SMTPServer } from 'smtp-server'
import { simpleParser } from 'mailparser'

export async function startMail(smtpPort, httpPort) {
  const mails = []
  const smtp = new SMTPServer({
    authOptional: true,
    disabledCommands: ['STARTTLS'],
    onData(stream, _session, done) {
      simpleParser(stream).then(m => {
        mails.push({
          to: m.to?.text, subject: m.subject, text: m.text, html: m.html || '',
          attachments: m.attachments.map(a => ({ type: a.contentType, size: a.size })),
        })
        done()
      }, done)
    },
  })
  const web = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(mails))
  })
  await Promise.all([[smtp, smtpPort], [web, httpPort]].map(([server, port]) =>
    new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve) })))
  return { close: () => { smtp.close(() => {}); web.close() } }
}
