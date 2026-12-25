// src/lib/site.ts

// Соцсети платформы. Впишите настоящие ссылки на аккаунты KazFilmFest:
// значок в подвале появляется, только когда ссылка заполнена
export const SOCIAL_LINKS = {
  instagram: '',
  youtube: '',
  telegram: '',
}

// Адрес сайта для sitemap.xml и robots.txt. На Vercel берётся боевой домен проекта
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.NEXTAUTH_URL || 'http://localhost:3000'

// Заголовок и описание страницы для поисковиков и карточек в соцсетях
export function pageMeta(title: string, description: string) {
  return {
    title: `${title} — KazFilmFest`,
    description,
    openGraph: {
      title: `${title} — KazFilmFest`,
      description,
      siteName: 'KazFilmFest',
      locale: 'ru_KZ',
      type: 'website' as const,
    },
  }
}
