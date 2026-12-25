import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Поиск', 'Умный поиск по фестивалям, фильмам, событиям и авторам на казахском, русском и английском.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
