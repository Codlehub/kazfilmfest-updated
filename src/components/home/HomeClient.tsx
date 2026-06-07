'use client'
import { useLang } from '@/lib/i18n'
import Link from 'next/link'
import { Film, Play, Calendar, Award, ArrowRight, Zap } from 'lucide-react'

export function HeroText({ festivalsCount, applicationsCount }: {
  festivalsCount: number
  applicationsCount: number
}) {
  const { t } = useLang()
  return (
    <>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-6 animate-fadeInUp">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"/>
        {t('heroTagline')}
      </div>
      <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6 tracking-tight animate-fadeInUp stagger-1">
        {t('heroTitle1')}<br/>
        <span className="text-brand-400">{t('heroTitle2')}</span><br/>
        {t('heroTitle3')}
      </h1>
      <p className="text-lg text-white/60 mb-8 leading-relaxed max-w-xl animate-fadeInUp stagger-2">
        {t('heroDesc')}
      </p>
      <div className="flex flex-wrap gap-3 animate-fadeInUp stagger-3">
        <Link href="/festivals" className="btn-primary">
          {t('viewFestivals')} <ArrowRight size={16}/>
        </Link>
        <Link href="/apply" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all">
          {t('submitApplication')}
        </Link>
        <Link href="/online" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 border border-red-400/30 text-sm font-semibold hover:bg-red-500/30 transition-all">
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"/>{t('heroTaglineLive')}
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14 animate-fadeInUp stagger-4">
        {[
          { value: `${festivalsCount || 5}`,       label: t('statFestivals') },
          { value: '93%',                           label: t('statBelieve') },
          { value: '22.5B',                         label: t('statBoxOffice') },
          { value: `${applicationsCount || 347}+`,  label: t('statApplications') },
        ].map(({ value, label }) => (
          <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/8 transition-colors">
            <div className="font-display text-2xl font-bold">{value}</div>
            <div className="text-xs text-white/40 mt-1 leading-snug">{label}</div>
          </div>
        ))}
      </div>
    </>
  )
}

export function FeaturedHeader() {
  const { t } = useLang()
  return (
    <div className="flex items-end justify-between mb-8">
      <div>
        <div className="badge bg-brand-100 text-brand-700 mb-2">{t('homeFlagship')}</div>
        <h2 className="section-title">{t('featuredFestivals')}</h2>
        <p className="text-[var(--muted)] mt-1">{t('featuredDesc')}</p>
      </div>
      <Link href="/festivals" className="btn-outline hidden sm:flex">{t('allFestivalsLink')} <ArrowRight size={14}/></Link>
    </div>
  )
}

export function QuickLinks() {
  const { t } = useLang()
  const links = [
    { icon: Film,     label: t('homeQuickFilm'),   href: '/apply',    color: 'bg-brand-50 text-brand-600 border-brand-200',  desc: t('homeQuickFilmDesc') },
    { icon: Play,     label: t('homeQuickWatch'),  href: '/online',   color: 'bg-red-50 text-red-600 border-red-200',         desc: t('homeQuickWatchDesc') },
    { icon: Calendar, label: t('homeQuickTicket'), href: '/tickets',  color: 'bg-amber-50 text-amber-600 border-amber-200',   desc: t('homeQuickTicketDesc') },
    { icon: Award,    label: t('homeQuickPitch'),  href: '/industry', color: 'bg-violet-50 text-violet-600 border-violet-200', desc: t('homeQuickPitchDesc') },
  ]
  return (
    <>
      <h2 className="section-title text-center mb-8">{t('homeQuickTitle')}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {links.map(({ icon: Icon, label, href, color, desc }) => (
          <Link key={href} href={href} className={`card border ${color.split(' ')[2]} p-5 text-center hover:-translate-y-1 transition-transform`}>
            <div className={`w-12 h-12 rounded-2xl ${color.split(' ')[0]} flex items-center justify-center mx-auto mb-3`}>
              <Icon size={22} className={color.split(' ')[1]}/>
            </div>
            <p className="font-semibold text-sm">{label}</p>
            <p className="text-xs text-[var(--muted)] mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

export function AllFestivalsHeader() {
  const { t } = useLang()
  return (
    <div className="flex items-end justify-between mb-8">
      <h2 className="section-title">{t('homeAllFestivals')}</h2>
      <Link href="/festivals" className="btn-outline hidden sm:flex">{t('homeViewAll')} <ArrowRight size={14}/></Link>
    </div>
  )
}

export function HomeCTA() {
  const { t } = useLang()
  return (
    <div className="max-w-3xl mx-auto px-4 text-center">
      <Zap size={32} className="text-brand-400 mx-auto mb-4 animate-float"/>
      <h2 className="font-display text-3xl font-bold mb-3">{t('homeCtaTitle')}</h2>
      <p className="text-white/60 mb-8">{t('homeCtaDesc')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/apply" className="btn-primary">{t('submitApplication')}</Link>
        <Link href="/auth/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all">
          {t('homeCtaRegister')}
        </Link>
      </div>
    </div>
  )
}
