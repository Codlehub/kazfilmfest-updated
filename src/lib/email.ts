// src/lib/email.ts
import nodemailer, { Transporter } from 'nodemailer'
import { SITE_URL } from '@/lib/site'

// Письма уходят через любой SMTP-сервер: Gmail, Resend, Yandex, Mailgun.
// Настройки — в SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS и EMAIL_FROM.
// Пока они не заданы, сайт работает как раньше, а письма пропускаются

let transporter: Transporter | null = null

export function emailConfigured() {
  return !!process.env.SMTP_HOST
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      // Недоступный почтовый сервер не должен подвешивать покупку билета или заявку
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    })
  }
  return transporter
}

type Attachment = { filename: string; content: Buffer; cid: string }

type Mail = {
  to: string
  subject: string
  // Абзацы письма; обычный текст, экранируется при вставке в HTML
  lines: string[]
  button?: { label: string; url: string }
  // Крупная строка под текстом: номер брони или заявки
  code?: string
  // Картинка в теле письма, например QR-код билета
  image?: Attachment
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderHtml(mail: Mail) {
  const p = (text: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#222">${escapeHtml(text)}</p>`
  return `<!doctype html><html lang="ru"><body style="margin:0;padding:24px 12px;background:#F7F5F2;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid #E5E3DE;border-radius:14px">
<tr><td style="padding:22px 28px;border-bottom:1px solid #E5E3DE;font-size:18px;font-weight:bold;color:#0D0D0D">KazFilmFest</td></tr>
<tr><td style="padding:26px 28px 12px">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#0D0D0D">${escapeHtml(mail.subject)}</h1>
${mail.lines.map(p).join('\n')}
${mail.code ? `<p style="margin:4px 0 18px;font-family:Consolas,monospace;font-size:18px;font-weight:bold;color:#993C1D;background:#FDF4F0;border-radius:10px;padding:12px 16px;display:inline-block">${escapeHtml(mail.code)}</p>` : ''}
${mail.image ? `<p style="margin:4px 0 18px"><img src="cid:${mail.image.cid}" alt="QR" width="200" height="200" style="display:block;border:1px solid #E5E3DE;border-radius:10px"></p>` : ''}
${mail.button ? `<p style="margin:8px 0 18px"><a href="${escapeHtml(mail.button.url)}" style="display:inline-block;background:#B8421E;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:bold;padding:12px 22px;border-radius:10px">${escapeHtml(mail.button.label)}</a></p>` : ''}
</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid #E5E3DE;font-size:12px;line-height:1.5;color:#6B6B6B">Это автоматическое письмо платформы KazFilmFest, отвечать на него не нужно.<br><a href="${SITE_URL}" style="color:#6B6B6B">${SITE_URL.replace(/^https?:\/\//, '')}</a></td></tr>
</table></td></tr></table></body></html>`
}

function renderText(mail: Mail) {
  return [
    ...mail.lines,
    mail.code,
    mail.button ? `${mail.button.label}: ${mail.button.url}` : undefined,
    'KazFilmFest',
  ].filter(Boolean).join('\n\n')
}

// Письмо не должно ломать основное действие: ошибка только пишется в лог
export async function sendEmail(mail: Mail): Promise<boolean> {
  if (!emailConfigured()) {
    console.warn(`[email] SMTP не настроен, письмо «${mail.subject}» не отправлено`)
    return false
  }
  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || `KazFilmFest <${process.env.SMTP_USER}>`,
      to: mail.to,
      subject: mail.subject,
      text: renderText(mail),
      html: renderHtml(mail),
      attachments: mail.image ? [{ ...mail.image, contentType: 'image/png' }] : undefined,
    })
    return true
  } catch (e: any) {
    console.error(`[email] не удалось отправить «${mail.subject}»:`, e?.message)
    return false
  }
}

const money = (n: number) => `${n.toLocaleString('ru-RU')} ₸`

export function sendPasswordResetEmail(to: string, name: string, token: string) {
  return sendEmail({
    to,
    subject: 'Восстановление пароля',
    lines: [
      `Здравствуйте, ${name}!`,
      'Вы запросили новый пароль на KazFilmFest. Ссылка действует 1 час и срабатывает один раз.',
      'Если это были не вы, просто проигнорируйте письмо: пароль останется прежним.',
    ],
    button: { label: 'Задать новый пароль', url: `${SITE_URL}/auth/reset?token=${encodeURIComponent(token)}` },
  })
}

export function sendTicketBookedEmail(to: string, ticket: { id: string; price: number; festivalName: string }) {
  return sendEmail({
    to,
    subject: 'Билет забронирован',
    lines: [
      `Вы забронировали билет на «${ticket.festivalName}». К оплате: ${money(ticket.price)}.`,
      'Оплатите по QR на странице билета и укажите в комментарии к переводу номер брони:',
    ],
    code: ticket.id,
    button: { label: 'Мои билеты', url: `${SITE_URL}/my-tickets` },
  })
}

export function sendTicketPaidEmail(to: string, ticket: { id: string; festivalName: string; qrCode: string }) {
  // QR хранится как data URL; в письмо он идёт вложенной картинкой
  const base64 = ticket.qrCode.startsWith('data:image/png;base64,') ? ticket.qrCode.slice('data:image/png;base64,'.length) : null
  return sendEmail({
    to,
    subject: 'Оплата подтверждена — ваш билет',
    lines: [
      `Оплата билета на «${ticket.festivalName}» подтверждена.`,
      'Покажите этот QR-код на входе. Он также есть в разделе «Мои билеты».',
    ],
    code: ticket.id,
    image: base64 ? { filename: `kazfilmfest-${ticket.id}.png`, content: Buffer.from(base64, 'base64'), cid: 'ticket-qr' } : undefined,
    button: { label: 'Мои билеты', url: `${SITE_URL}/my-tickets` },
  })
}

export function sendApplicationSubmittedEmail(to: string, app: { id: string; festivalName: string }) {
  return sendEmail({
    to,
    subject: 'Заявка принята',
    lines: [
      `Ваша заявка на фестиваль «${app.festivalName}» получена. Мы сообщим, когда изменится её статус.`,
      'Номер заявки:',
    ],
    code: app.id,
    button: { label: 'Мои заявки', url: `${SITE_URL}/my-applications` },
  })
}

const APPLICATION_STATUS: Record<string, string> = {
  REVIEWING: 'взята на рассмотрение',
  APPROVED: 'одобрена',
  REJECTED: 'отклонена',
}

export function sendApplicationStatusEmail(to: string, app: { id: string; festivalName: string; status: string }) {
  const status = APPLICATION_STATUS[app.status]
  if (!status) return Promise.resolve(false)
  return sendEmail({
    to,
    subject: `Заявка ${status}`,
    lines: [`Ваша заявка на фестиваль «${app.festivalName}» ${status}.`, 'Номер заявки:'],
    code: app.id,
    button: { label: 'Мои заявки', url: `${SITE_URL}/my-applications` },
  })
}
