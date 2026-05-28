'use client'
import Link from 'next/link'
import { Film, Mail, Instagram, Youtube } from 'lucide-react'
import { useLang } from '@/lib/i18n'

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
            <div className="flex gap-3">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-brand-500 transition-colors">
                <Instagram size={14}/>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-red-500 transition-colors">
                <Youtube size={14}/>
              </a>
              <a href="https://t.me/kazfilmfest" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-sky-500 transition-colors text-xs font-bold">
                TG
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-sm">Фестивали</h4>
            <ul className="space-y-2">
              {[['Все фестивали','/festivals'],['Карта','/map'],['Архив победителей','/archive'],['Расписание','/schedule']].map(([l,h]) => (
                <li key={h}><Link href={h} className="text-white/50 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-sm">Участие</h4>
            <ul className="space-y-2">
              {[['Подать заявку','/apply'],['Онлайн-трансляции','/online'],['Купить билет','/tickets'],['Авторам','/creators']].map(([l,h]) => (
                <li key={h}><Link href={h} className="text-white/50 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-sm">Платформа</h4>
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

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/30">
          <p>© 2025 KazFilmFest. {t('rights')}</p>
          <div className="flex gap-4">
            <Link href="/team" className="hover:text-white/60 transition-colors">{t('aboutProject')}</Link>
            <Link href="/archive" className="hover:text-white/60 transition-colors">{t('archiveWinners')}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
