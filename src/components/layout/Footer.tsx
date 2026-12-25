'use client'
import Link from 'next/link'
import { Film, Mail, Instagram, Youtube, Send } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { SOCIAL_LINKS } from '@/lib/site'

const SOCIALS = [
  { url: SOCIAL_LINKS.instagram, label: 'Instagram', icon: Instagram, hover: 'hover:bg-brand-600' },
  { url: SOCIAL_LINKS.youtube, label: 'YouTube', icon: Youtube, hover: 'hover:bg-red-600' },
  { url: SOCIAL_LINKS.telegram, label: 'Telegram', icon: Send, hover: 'hover:bg-sky-600' },
].filter(s => s.url)

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="bg-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3 font-display font-bold text-lg">
              <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center">
                <Film size={16} className="text-white"/>
              </div>
              KazFilmFest
            </div>
            <p className="text-white/50 text-sm leading-relaxed mb-4">{t('footerDesc')}</p>
            {SOCIALS.length > 0 && (
              <div className="flex gap-3">
                {SOCIALS.map(({ url, label, icon: Icon, hover }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}
                    className={`w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center ${hover} transition-colors`}>
                    <Icon size={14}/>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-semibold mb-3 text-sm">Фестивали</h2>
            <ul className="space-y-2">
              {[['Все фестивали','/festivals'],['Карта','/map'],['Архив победителей','/archive'],['Расписание','/schedule']].map(([l,h]) => (
                <li key={h}><Link href={h} className="text-white/50 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold mb-3 text-sm">Участие</h2>
            <ul className="space-y-2">
              {[['Подать заявку','/apply'],['Онлайн-трансляции','/online'],['Купить билет','/tickets'],['Авторам','/creators']].map(([l,h]) => (
                <li key={h}><Link href={h} className="text-white/50 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold mb-3 text-sm">Платформа</h2>
            <ul className="space-y-2">
              {[['Новости','/news'],['Индустрия','/industry'],['Спонсорам','/sponsors'],['О проекте','/team'],['Поиск','/search']].map(([l,h]) => (
                <li key={h}><Link href={h} className="text-white/50 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
            <div className="mt-4">
              <a href="mailto:info@kazfilmfest.kz" className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm transition-colors">
                <Mail size={12}/>info@kazfilmfest.kz
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} KazFilmFest. {t('rights')}</p>
          <div className="flex gap-4">
            <Link href="/team" className="hover:text-white transition-colors">{t('aboutProject')}</Link>
            <Link href="/archive" className="hover:text-white transition-colors">{t('archiveWinners')}</Link>
          </div>
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-1 mt-3 text-xs text-white/60">
          <Link href="/privacy" className="hover:text-white transition-colors">{t('legalPrivacy')}</Link>
          <Link href="/terms" className="hover:text-white transition-colors">{t('legalTerms')}</Link>
          <Link href="/offer" className="hover:text-white transition-colors">{t('legalOffer')}</Link>
        </div>
      </div>
    </footer>
  )
}
