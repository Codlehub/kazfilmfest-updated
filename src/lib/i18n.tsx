'use client'
// src/components/layout/Footer.tsx
import Link from 'next/link'
import { Film } from 'lucide-react'
import { useLang } from '@/lib/i18n'

export function Footer() {
  const { t } = useLang()

  return (
    <footer className="bg-dark text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">

          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 font-display font-bold text-xl mb-3">
              <span className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
                <Film size={16} className="text-white" />
              </span>
              <span>Kaz<span className="text-brand-400">Film</span>Fest</span>
            </div>
            <p className="text-sm text-white/50 leading-relaxed">
              {t('footerDesc')}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">
              {t('festivals')}
            </h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/festivals" className="hover:text-white transition-colors">{t('allFestivals')}</Link></li>
              <li><Link href="/map" className="hover:text-white transition-colors">{t('map')}</Link></li>
              <li><Link href="/archive" className="hover:text-white transition-colors">{t('archiveWinners')}</Link></li>
              <li><Link href="/schedule" className="hover:text-white transition-colors">{t('schedule')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">
              {t('participation')}
            </h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/apply" className="hover:text-white transition-colors">{t('apply')}</Link></li>
              <li><Link href="/tickets" className="hover:text-white transition-colors">{t('buyTicket')}</Link></li>
              <li><Link href="/online" className="hover:text-white transition-colors">{t('onlineStreams')}</Link></li>
              <li><Link href="/creators" className="hover:text-white transition-colors">{t('creators')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">
              {t('aboutProject')}
            </h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/industry" className="hover:text-white transition-colors">{t('pitchWorkshops')}</Link></li>
              <li><Link href="/sponsors" className="hover:text-white transition-colors">{t('sponsors')}</Link></li>
              <li><Link href="/news" className="hover:text-white transition-colors">{t('news')}</Link></li>
              <li><Link href="/auth/register" className="hover:text-white transition-colors">{t('register')}</Link></li>
              <li><Link href="/team" className="hover:text-white transition-colors">{t('aboutTeam')}</Link></li>
            </ul>
          </div>

        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/30">
          <p>© 2025 KazFilmFest. {t('rights')}</p>
          <p>{t('heroTagline')}</p>
        </div>
      </div>
    </footer>
  )
}
