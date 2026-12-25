import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = {
  ...pageMeta('Новый пароль', 'Задайте новый пароль для аккаунта KazFilmFest.'),
  robots: { index: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
