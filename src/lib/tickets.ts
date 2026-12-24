// src/lib/tickets.ts
import { createHmac } from 'crypto'

export const TICKET_PRICES = {
  STANDARD: 3000,
  VIP: 15000,
  PRESS: 0,
  ONLINE: 500,
  INDUSTRY: 8000,
} as const

export type TicketTypeId = keyof typeof TICKET_PRICES

// Содержимое QR-кода: KFF:<id билета>:<подпись>. Без NEXTAUTH_SECRET подпись
// не подделать, поэтому на входе код можно проверить даже без базы
export function ticketQrPayload(ticketId: string) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET не задан')
  const signature = createHmac('sha256', secret).update(ticketId).digest('base64url').slice(0, 22)
  return `KFF:${ticketId}:${signature}`
}

// QR-код для входа отдаём только после подтверждения оплаты
export function withoutUnpaidQr<T extends { status: string; qrCode: string }>(ticket: T) {
  return { ...ticket, qrCode: ticket.status === 'PAID' ? ticket.qrCode : null }
}
