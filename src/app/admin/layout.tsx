import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Панель администратора', 'Управление платформой KazFilmFest.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
