// src/app/robots.ts
import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Личные кабинеты и API поисковикам не нужны
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin', '/profile', '/settings', '/my-applications', '/my-messages', '/my-tickets', '/notifications', '/organizer'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
