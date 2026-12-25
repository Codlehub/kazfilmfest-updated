import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Новый фестиваль', 'Добавьте свой кинофестиваль на платформу KazFilmFest.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
