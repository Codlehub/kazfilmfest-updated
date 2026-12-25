import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = {
  ...pageMeta('Восстановление пароля', 'Восстановление доступа к аккаунту KazFilmFest.'),
  robots: { index: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
