import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Новости', 'Новости казахстанского кино и кинофестивалей: анонсы, дедлайны, итоги.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
