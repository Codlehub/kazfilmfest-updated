import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Билеты', 'Билеты и аккредитации на кинофестивали Казахстана: стандарт, VIP, индустрия и онлайн-доступ.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
