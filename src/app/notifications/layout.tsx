import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Уведомления', 'Уведомления о заявках, билетах и сообщениях.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
