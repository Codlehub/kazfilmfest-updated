// src/app/sitemap.ts
import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { SITE_URL } from '@/lib/site'

export const revalidate = 86400

const PUBLIC_PAGES = [
  '', '/festivals', '/films', '/map', '/archive', '/schedule', '/online', '/apply',
  '/tickets', '/industry', '/creators', '/news', '/sponsors', '/team', '/search',
  '/privacy', '/terms', '/offer',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Если база недоступна, карта сайта всё равно отдаётся, просто без страниц фестивалей
  const festivals = await prisma.festival
    .findMany({ select: { slug: true, updatedAt: true } })
    .catch(() => [])

  return [
    ...PUBLIC_PAGES.map(path => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1 : 0.7,
    })),
    ...festivals.map(f => ({
      url: `${SITE_URL}/festivals/${f.slug}`,
      lastModified: f.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ]
}
