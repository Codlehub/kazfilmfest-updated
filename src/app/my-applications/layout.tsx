import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Мои заявки', 'Статусы ваших заявок на кинофестивали.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
