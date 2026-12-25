import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Спонсорам', 'Спонсорские пакеты кинофестивалей Казахстана: охват аудитории, форматы участия, заявка на партнёрство.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
