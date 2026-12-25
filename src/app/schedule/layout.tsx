import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Расписание', 'Расписание показов, питчингов и мастер-классов кинофестивалей Казахстана.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
