import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Вход', 'Вход в личный кабинет KazFilmFest: заявки, билеты и переписка.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
