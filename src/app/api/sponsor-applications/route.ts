import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/validation'
import { rateLimit, clientIp, tooManyRequests } from '@/lib/rate-limit'

// Список заявок отдаёт только /api/admin/sponsors: здесь контакты компаний,
// поэтому публичного GET у этого маршрута нет
const schema = z.object({
  company: z.string().trim().min(1, 'Заполните обязательные поля').max(200),
  name: z.string().trim().max(200).optional(),
  email: z.string().trim().email('Некорректный email').max(200),
  phone: z.string().trim().max(50).optional(),
  message: z.string().trim().max(3000).optional(),
  tier: z.string().trim().min(1).max(100),
})

export async function POST(req: Request) {
  const limit = rateLimit(`sponsor:${clientIp(req)}`, 5, 60 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfter)

  const parsed = await parseJson(req, schema)
  if ('error' in parsed) return parsed.error
  const { company, name, email, phone, message, tier } = parsed.data

  // Сохраняем заявку в БД
  await prisma.sponsorApplication.create({
    data: { company, contactName: name || null, email, phone: phone || null, message: message || null, tier },
  })

  // Создаём уведомление всем администраторам
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } })
  await prisma.notification.createMany({
    data: admins.map(admin => ({
      userId: admin.id,
      type: 'SYSTEM' as const,
      title: `Новая спонсорская заявка — ${tier}`,
      message: `Компания: ${company}. Контакт: ${name || '—'}, ${email}${phone ? ', ' + phone : ''}`,
      link: '/admin?tab=sponsors',
    })),
  })

  return NextResponse.json({ ok: true })
}
