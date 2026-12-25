import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Регистрация', 'Создайте аккаунт KazFilmFest, чтобы подавать заявки на фестивали и покупать билеты.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
