import { pageMeta } from '@/lib/site'

// Страница клиентская, поэтому её заголовок и описание заданы здесь
export const metadata = pageMeta('Подать заявку', 'Подайте фильм на кинофестивали Казахстана: одна форма для режиссёров, команд, прессы и зрителей, AI-помощник для питча.')

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
