// src/app/team/page.tsx
import { TeamClient } from './TeamClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('О команде', 'Команда и миссия KazFilmFest — единой платформы кинофестивалей Казахстана.')

export default function TeamPage() {
  return <TeamClient />
}
