'use client'
// src/components/layout/Header.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { LangSwitcher } from '@/components/ui/LangSwitcher'
import { useLang } from '@/lib/i18n'
import {
  Film, Calendar, Globe, BookOpen, PenSquare, Users,
  Megaphone, Handshake, Archive, Building2, Menu, X,
  Search, Bell, UserCircle, LogOut, ChevronDown, Star
} from 'lucide-react'

export function Header() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { t } = useLang()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const navGroups = [
    {
      label: t('festivals'), href: '/festivals', icon: Film,
      children: [
        { label: t('allFestivals'), href: '/festivals', icon: Film },
        { label: t('map'), href: '/map', icon: Globe },
        { label: t('archive'), href: '/archive', icon: Archive },
        { label: t('schedule'), href: '/schedule', icon: Calendar },
      ],
    },
    {
      label: t('films'), href: '/films', icon: BookOpen,
      children: [
        { label: t('allFilms'), href: '/films', icon: Film },
        { label: t('kazFilms'), href: '/films?kz=true', icon: Star },
      ],
    },
    {
      label: t('participation'), href: '/apply', icon: PenSquare,
      children: [
        { label: t('apply'), href: '/apply', icon: PenSquare },
        { label: t('onlineStreams'), href: '/online', icon: Globe },
        { label: t('buyTicket'), href: '/tickets', icon: Star },
      ],
    },
    {
      label: t('industry'), href: '/industry', icon: Building2,
      children: [
        { label: t('pitchWorkshops'), href: '/industry', icon: Building2 },
        { label: t('creators'), href: '/creators', icon: Users },
      ],
    },
    { label: t('news'), href: '/news', icon: Megaphone },
    { label: t('sponsors'), href: '/sponsors', icon: Handshake },
    { label: t('aboutTeam'), href: '/team', icon: Users },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl shrink-0">
            <span className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Film size={16} className="text-white" />
            </span>
            <span>Kaz<span className="text-brand-500">Film</span>Fest</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navGroups.map((group) => (
              <div
                key={group.href}
                className="relative"
                onMouseEnter={() => setOpenGroup(group.href)}
                onMouseLeave={() => setOpenGroup(null)}
              >
                <Link
                  href={group.href}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    pathname.startsWith(group.href) && group.href !== '/'
                      ? 'text-brand-500 bg-brand-50'
                      : 'text-[#555] hover:text-dark hover:bg-surface'
                  )}
                >
                  {group.label}
                  {group.children && <ChevronDown size={13} className="opacity-50" />}
                </Link>
                {group.children && openGroup === group.href && (
                  <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-[var(--border)] rounded-xl shadow-lg overflow-hidden animate-fade-in">
                    {group.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#555] hover:bg-surface hover:text-dark transition-colors"
                      >
                        <child.icon size={14} className="text-[var(--muted)]" />
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            <LangSwitcher />
            <Link href="/search" className="btn-ghost p-2"><Search size={18} /></Link>
            {session ? (
              <>
                <Link href="/profile/notifications" className="btn-ghost p-2 relative">
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface transition-colors">
                    <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
                      {session.user?.name?.charAt(0) || 'U'}
                    </div>
                    <span className="text-sm font-medium">{session.user?.name?.split(' ')[0]}</span>
                    <ChevronDown size={13} className="opacity-50" />
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-[var(--border)] rounded-xl shadow-lg overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface">
                      <UserCircle size={14} /> {t('profile')}
                    </Link>
                    <Link href="/profile/applications" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface">
                      <PenSquare size={14} /> {t('myApplications')}
                    </Link>
                    <Link href="/profile/tickets" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface">
                      <Star size={14} /> {t('myTickets')}
                    </Link>
                    <hr className="border-[var(--border)] mx-4" />
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full"
                    >
                      <LogOut size={14} /> {t('logout')}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-ghost text-sm">{t('login')}</Link>
                <Link href="/auth/register" className="btn-primary text-sm">{t('register')}</Link>
              </>
            )}
          </div>

          <button className="lg:hidden p-2 rounded-lg hover:bg-surface" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-white px-4 py-4 space-y-1">
          <div className="mb-3"><LangSwitcher /></div>
          {navGroups.map((group) => (
            <div key={group.href}>
              <Link href={group.href} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-surface" onClick={() => setMobileOpen(false)}>
                <group.icon size={16} className="text-brand-500" />
                {group.label}
              </Link>
              {group.children && (
                <div className="ml-6 space-y-0.5">
                  {group.children.slice(1).map((child) => (
                    <Link key={child.href} href={child.href} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:text-dark hover:bg-surface" onClick={() => setMobileOpen(false)}>
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <hr className="border-[var(--border)] my-2" />
          {session ? (
            <button onClick={() => signOut()} className="flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 w-full">
              <LogOut size={16} /> {t('logout')}
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/auth/login" className="btn-outline flex-1 justify-center" onClick={() => setMobileOpen(false)}>{t('login')}</Link>
              <Link href="/auth/register" className="btn-primary flex-1 justify-center" onClick={() => setMobileOpen(false)}>{t('register')}</Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
