import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { SettingsClient } from './SettingsClient'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('Настройки', 'Настройки аккаунта, уведомлений и приватности.')

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/auth/login')

  const userId = (session.user as any).id
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      notifDeadlines: true,
      notifNewFestivals: true,
      notifMessages: true,
      notifApplications: true,
      notifDigest: true,
      privacyShowInCreators: true,
      privacyShowPortfolio: true,
      privacyWhoCanMessage: true,
      theme: true,
    },
  })

  const typedUser = user ? {
    ...user,
    privacyWhoCanMessage: (user.privacyWhoCanMessage ?? 'EVERYONE') as 'EVERYONE' | 'VERIFIED' | 'NOBODY',
    theme: (user.theme ?? 'system') as 'light' | 'dark' | 'system',
  } : null

  return <SettingsClient user={typedUser} />
}
