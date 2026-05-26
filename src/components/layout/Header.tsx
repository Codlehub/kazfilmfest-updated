'use client'
// src/components/layout/Header.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { LangSwitcher } from '@/components/ui/LangSwitcher'
import {
  Film, Calendar, Globe, BookOpen, PenSquare, Users,
  Megaphone, Handshake, Archive, Building2, Menu, X,
  Search, Bell, UserCircle, LogOut, ChevronDown, Star
} from 'lucide-react'

const navGroups = [
  {
    label: 'Фестивали',
    href: '/festivals',
    icon: Film,
    children: [
      { label: 'Все фестивали', href: '/festivals', icon: Film },
      { label: 'Карта', href: '/map', icon: Globe },
      { label: 'Архив', href: '/archive', icon: Archive },
      { label: 'Расписание', href: '/schedule', icon: Calendar },
    ],
  },
  {
    label: 'Фильмы',
    href: '/films',
    icon: BookOpen,
    children: [
      { label: 'Все фильмы', href: '/films', icon: Film },
      { label: 'Казахстанское кино', href: '/films?kz=true', icon: Star },
    ],
  },
  {
    label: 'Участие',
    href: '/apply',
    icon: PenSquare,
    children: [
      { label: 'Подать заявку', href: '/apply', icon: PenSquare },
      { label: 'Онлайн-трансляции', href: '/online', icon: Globe },
      { label: 'Купить билет', href: '/tickets', icon: Star },
    ],
  },
  {
    label: 'Индустрия',
    href: '/industry',
    icon: Building2,
    children: [
      { label: 'Питчинги и воркшопы', href: '/industry', icon: Building2 },
      { label: 'Авторы', href: '/creators', icon: Users },
    ],
  },
  { label: 'Новости', href: '/news', icon: Megaphone },
  { label: 'Спонсорам', href: '/sponsors', icon: Handshake },
  { label: 'О команде', href: '/team', icon: Users },
]

export function Header() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl shrink-0">
            <span className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Film size={16} className="text-white" />
            </span>
            <span>Kaz<span className="text-brand-500">Film</span>Fest</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navGroups.map((group) => (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => setOpenGroup(group.label)}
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

                {group.children && openGroup === group.label && (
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

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-2">
            <LangSwitcher />
            <Link href="/search" className="btn-ghost p-2">
              <Search size={18} />
            </Link>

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
                      <UserCircle size={14} /> Личный кабинет
                    </Link>
                    <Link href="/profile/applications" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface">
                      <PenSquare size={14} /> Мои заявки
                    </Link>
                    <Link href="/profile/tickets" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface">
                      <Star size={14} /> Мои билеты
                    </Link>
                    <hr className="border-[var(--border)] mx-4" />
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full"
                    >
                      <LogOut size={14} /> Выйти
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-ghost text-sm">Войти</Link>
                <Link href="/auth/register" className="btn-primary text-sm">Регистрация</Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-surface"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-white px-4 py-4 space-y-1">
          {navGroups.map((group) => (
            <div key={group.label}>
              <Link
                href={group.href}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-surface"
                onClick={() => setMobileOpen(false)}
              >
                <group.icon size={16} className="text-brand-500" />
                {group.label}
              </Link>
              {group.children && (
                <div className="ml-6 space-y-0.5">
                  {group.children.slice(1).map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:text-dark hover:bg-surface"
                      onClick={() => setMobileOpen(false)}
                    >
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
              <LogOut size={16} /> Выйти
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/auth/login" className="btn-outline flex-1 justify-center" onClick={() => setMobileOpen(false)}>Войти</Link>
              <Link href="/auth/register" className="btn-primary flex-1 justify-center" onClick={() => setMobileOpen(false)}>Регистрация</Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
