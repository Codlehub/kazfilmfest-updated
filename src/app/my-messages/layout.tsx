import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Сообщения', 'Личная переписка с авторами и организаторами.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
