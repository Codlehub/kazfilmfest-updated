'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { Film, ChevronDown, Menu, X, Bell, Search, User, LogOut, Settings, Ticket, ClipboardList, Shield } from 'lucide-react'
import { useLang, Lang } from '@/lib/i18n'

const LANG_FLAGS: Record<Lang, string> = { ru: '🇷🇺', en: '🇬🇧', kz: '🇰🇿' }

export function Header() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { t, lang, setLang } = useLang()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [festOpen, setFestOpen] = useState(false)
  const [filmsOpen, setFilmsOpen] = useState(false)
  const [partOpen, setPartOpen] = useState(false)
  const [indOpen, setIndOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const isAdmin = (session?.user as any)?.role === 'ADMIN'
  console.log('avatar:', (session?.user as any)?.avatar)
  console.log('image:', session?.user?.image)
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  useEffect(() => {
    if (!session) return
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/notifications')
        const data = await res.json()
        if (Array.isArray(data)) setUnreadCount(data.filter((n: any) => !n.isRead).length)
      } catch {}
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [session])

  useEffect(() => {
    if (pathname === '/notifications') setUnreadCount(0)
  }, [pathname])

  // Закрываем мобильное меню при смене страницы
  useEffect(() => { setMobileOpen(false) }, [pathname])

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[var(--border)] shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center h-14 gap-2">

          {/* ✅ Логотип — фикс: убрали лишние элементы на мобильном */}
          <Link href="/" className="flex items-center gap-1.5 font-display font-bold text-dark shrink-0 hover:text-brand-500 transition-colors">
            <img
              src="https://qiftuqeabafgyyxbsrdb.supabase.co/storage/v1/object/public/applications/Posters/Astana_IT_University-removebg-preview.png"
              alt="KazFilmFest"
              className="h-8 w-auto"  // было h-12, слишком большое
            />
            {/* Иконка только на md+ */}
            <div className="hidden md:flex w-7 h-7 rounded-lg bg-dark items-center justify-center">
              <Film size={14} className="text-brand-400"/>
            </div>
            <span className="text-sm sm:text-base">KazFilmFest</span> {/* было hidden sm:block */}
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 ml-2">
            <div className="relative" onMouseEnter={() => setFestOpen(true)} onMouseLeave={() => setFestOpen(false)}>
              <button className={`btn-ghost text-xs flex items-center gap-1 ${isActive('/festivals') || isActive('/map') || isActive('/archive') ? 'text-brand-500' : ''}`}>
                {t('festivals')}<ChevronDown size={12}/>
              </button>
              {festOpen && (
                <div className="absolute top-full left-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 min-w-[160px] animate-fadeIn z-50">
                  <Link href="/festivals" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('allFestivals')}</Link>
                  <Link href="/map" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('map')}</Link>
                  <Link href="/archive" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('archive')}</Link>
                  <Link href="/schedule" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('schedule')}</Link>
                </div>
              )}
            </div>

            <div className="relative" onMouseEnter={() => setFilmsOpen(true)} onMouseLeave={() => setFilmsOpen(false)}>
              <button className={`btn-ghost text-xs flex items-center gap-1 ${isActive('/films') ? 'text-brand-500' : ''}`}>
                {t('films')}<ChevronDown size={12}/>
              </button>
              {filmsOpen && (
                <div className="absolute top-full left-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 min-w-[160px] animate-fadeIn z-50">
                  <Link href="/films" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('allFilms')}</Link>
                  <Link href="/films?filter=kz" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">🇰🇿 {t('kazFilms')}</Link>
                </div>
              )}
            </div>

            <div className="relative" onMouseEnter={() => setPartOpen(true)} onMouseLeave={() => setPartOpen(false)}>
              <button className={`btn-ghost text-xs flex items-center gap-1 ${isActive('/apply') || isActive('/online') || isActive('/tickets') ? 'text-brand-500' : ''}`}>
                {t('participation')}<ChevronDown size={12}/>
              </button>
              {partOpen && (
                <div className="absolute top-full left-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 min-w-[180px] animate-fadeIn z-50">
                  <Link href="/apply" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('apply')}</Link>
                  <Link href="/online" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('onlineStreams')}</Link>
                  <Link href="/tickets" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('buyTicket')}</Link>
                  <Link href="/recommend" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors"> AI-подбор</Link>
                </div>
              )}
            </div>

            <div className="relative" onMouseEnter={() => setIndOpen(true)} onMouseLeave={() => setIndOpen(false)}>
              <button className={`btn-ghost text-xs flex items-center gap-1 ${isActive('/industry') || isActive('/creators') ? 'text-brand-500' : ''}`}>
                {t('industry')}<ChevronDown size={12}/>
              </button>
              {indOpen && (
                <div className="absolute top-full left-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 min-w-[180px] animate-fadeIn z-50">
                  <Link href="/industry" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('pitchWorkshops')}</Link>
                  <Link href="/creators" className="block px-4 py-2 text-sm hover:bg-[var(--surface)] transition-colors">{t('creators')}</Link>
                </div>
              )}
            </div>

            <Link href="/news" className={`btn-ghost text-xs ${isActive('/news') ? 'text-brand-500' : ''}`}>{t('news')}</Link>
            <Link href="/sponsors" className={`btn-ghost text-xs ${isActive('/sponsors') ? 'text-brand-500' : ''}`}>{t('sponsors')}</Link>
          </nav>

          {/* ✅ Right controls — компактнее на мобильном */}
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">

            {/* Поиск — только иконка */}
            <Link href="/search" className="btn-ghost p-2 rounded-lg" title={t('search')}>
              <Search size={16}/>
            </Link>

            {/* Уведомления — только если залогинен */}
            {session && (
              <Link href="/notifications" className="relative btn-ghost p-2 rounded-lg">
                <Bell size={16}/>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {/* ✅ Lang switcher — только флаг на мобильном, флаг+код на десктопе */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="btn-ghost flex items-center gap-1 px-1.5 py-1.5 sm:px-2"
              >
                <span className="text-base leading-none">{LANG_FLAGS[lang]}</span>
                <span className="hidden sm:block uppercase text-xs">{lang}</span>
                <ChevronDown size={10} className="hidden sm:block"/>
              </button>
              {langOpen && (
                <div className="absolute top-full right-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 animate-fadeIn z-50">
                  {(['ru','en','kz'] as Lang[]).map(l => (
                    <button key={l} onClick={() => { setLang(l); setLangOpen(false) }}
                      className={`flex items-center gap-2 px-4 py-2 text-sm w-full hover:bg-[var(--surface)] transition-colors ${lang===l ? 'text-brand-500 font-semibold' : ''}`}>
                      <span>{LANG_FLAGS[l]}</span>
                      <span className="uppercase">{l}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ✅ User menu — аватар без имени на мобильном */}
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserOpen(!userOpen)}
                  className="flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-xl hover:bg-[var(--surface)] transition-colors"
                >
                  {(session.user as any)?.avatar ? (
                    <img src={(session.user as any).avatar} alt="" className="w-7 h-7 rounded-lg object-cover"/>
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs">
                      {session.user?.name?.charAt(0) || 'U'}
                    </div>
                  )}
                  {/* Имя только на md+ */}
                  <span className="hidden md:block text-sm font-medium max-w-[80px] truncate">{session.user?.name}</span>
                  <ChevronDown size={12} className="hidden sm:block"/>
                </button>
                {userOpen && (
                  <div className="absolute top-full right-0 bg-white border border-[var(--border)] rounded-xl shadow-lg py-1 min-w-[200px] animate-fadeIn z-50">
                    <Link href="/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors"><User size={14}/>{t('profile')}</Link>
                    <Link href="/settings" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors"><Settings size={14}/>Настройки</Link>
                    <Link href="/my-applications" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors"><ClipboardList size={14}/>{t('myApplications')}</Link>
                    <Link href="/my-tickets" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors"><Ticket size={14}/>{t('myTickets')}</Link>
                    <Link href="/notifications" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors">
                      <Bell size={14}/>{t('notifications')}
                      {unreadCount > 0 && <span className="ml-auto badge bg-red-100 text-red-600">{unreadCount}</span>}
                    </Link>
                    {isAdmin && (
                      <>
                        <div className="border-t border-[var(--border)] my-1"/>
                        <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface)] transition-colors text-brand-600 font-semibold"><Shield size={14}/>Панель администратора</Link>
                      </>
                    )}
                    <div className="border-t border-[var(--border)] my-1"/>
                    <button onClick={() => signOut()} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 transition-colors w-full"><LogOut size={14}/>{t('logout')}</button>
                  </div>
                )}
              </div>
            ) : (
              // ✅ Не авторизован — только Register на мобильном, оба на sm+
              <div className="flex items-center gap-1.5">
                <Link href="/auth/login" className="btn-ghost text-xs hidden sm:flex">{t('login')}</Link>
                <Link href="/auth/register" className="btn-primary text-xs px-3 py-2">{t('register')}</Link>
              </div>
            )}

            {/* Burger — только до lg */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden btn-ghost p-2 ml-0.5 min-w-[36px] min-h-[36px] flex items-center justify-center"
            >
              {mobileOpen ? <X size={18}/> : <Menu size={18}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-white animate-fadeInUp max-h-[calc(100vh-56px)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
            {/* ✅ Группировка по разделам */}
            <p className="px-4 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{t('festivals')}</p>
            {[
              {href:'/festivals', label:t('allFestivals')},
              {href:'/map', label:t('map')},
              {href:'/archive', label:t('archive')},
              {href:'/schedule', label:t('schedule')},
            ].map(({href,label}) => (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive(href) ? 'bg-brand-50 text-brand-600' : 'hover:bg-[var(--surface)]'}`}>
                {label}
              </Link>
            ))}

            <p className="px-4 pt-2 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{t('films')}</p>
            {[
              {href:'/films', label:t('allFilms')},
              {href:'/apply', label:t('apply')},
              {href:'/online', label:t('onlineStreams')},
              {href:'/tickets', label:t('buyTicket')},
          {href:'/recommend', label:'AI-подбор'},
            ].map(({href,label}) => (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive(href) ? 'bg-brand-50 text-brand-600' : 'hover:bg-[var(--surface)]'}`}>
                {label}
              </Link>
            ))}

            <p className="px-4 pt-2 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{t('industry')}</p>
            {[
              {href:'/industry', label:t('pitchWorkshops')},
              {href:'/creators', label:t('creators')},
              {href:'/news', label:t('news')},
              {href:'/sponsors', label:t('sponsors')},
            ].map(({href,label}) => (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive(href) ? 'bg-brand-50 text-brand-600' : 'hover:bg-[var(--surface)]'}`}>
                {label}
              </Link>
            ))}

            {/* Авторизованный пользователь */}
            {session ? (
              <>
                <div className="border-t border-[var(--border)] pt-3 mt-2"/>
                <p className="px-4 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Аккаунт</p>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[var(--surface)]"><User size={15}/>{t('profile')}</Link>
                <Link href="/settings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[var(--surface)]"><Settings size={15}/>Настройки</Link>
                <Link href="/my-applications" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[var(--surface)]"><ClipboardList size={15}/>{t('myApplications')}</Link>
                <Link href="/my-tickets" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[var(--surface)]"><Ticket size={15}/>{t('myTickets')}</Link>
                <Link href="/notifications" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[var(--surface)]">
                  <Bell size={15}/>{t('notifications')}
                  {unreadCount > 0 && <span className="ml-auto text-xs font-bold text-red-500">{unreadCount}</span>}
                </Link>
                {isAdmin && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-brand-600 hover:bg-brand-50"><Shield size={15}/>Панель администратора</Link>
                )}
                <button onClick={() => signOut()} className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"><LogOut size={15}/>{t('logout')}</button>
              </>
            ) : (
              // ✅ Кнопки входа в мобильном меню
              <div className="border-t border-[var(--border)] pt-3 mt-2 flex gap-2">
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="flex-1 btn-ghost text-sm text-center py-2.5">{t('login')}</Link>
                <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="flex-1 btn-primary text-sm text-center py-2.5">{t('register')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
