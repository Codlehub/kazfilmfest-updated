import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Онлайн-трансляции', 'Онлайн-трансляции и записи с кинофестивалей Казахстана с субтитрами на казахском, русском и английском.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
