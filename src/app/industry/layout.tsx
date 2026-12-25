import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Индустрия', 'Питчинги, воркшопы и мастер-классы для кинематографистов Казахстана: запись на события.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
