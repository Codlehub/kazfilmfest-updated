import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Архив победителей', 'Победители и призёры кинофестивалей Казахстана по годам и номинациям.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
