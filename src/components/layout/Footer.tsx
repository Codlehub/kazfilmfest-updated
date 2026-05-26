// src/components/layout/Footer.tsx
import Link from 'next/link'
import { Film } from 'lucide-react'

export function Footer() {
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
              Единая платформа кинофестивалей Казахстана. Участие, трансляции, поддержка авторов.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">Фестивали</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/festivals" className="hover:text-white transition-colors">Все фестивали</Link></li>
              <li><Link href="/map" className="hover:text-white transition-colors">Карта</Link></li>
              <li><Link href="/archive" className="hover:text-white transition-colors">Архив победителей</Link></li>
              <li><Link href="/schedule" className="hover:text-white transition-colors">Расписание</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">Участие</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/apply" className="hover:text-white transition-colors">Подать заявку</Link></li>
              <li><Link href="/tickets" className="hover:text-white transition-colors">Купить билет</Link></li>
              <li><Link href="/online" className="hover:text-white transition-colors">Онлайн-показы</Link></li>
              <li><Link href="/creators" className="hover:text-white transition-colors">Авторам</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-white/70 uppercase tracking-wider">О платформе</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link href="/industry" className="hover:text-white transition-colors">Индустрия</Link></li>
              <li><Link href="/sponsors" className="hover:text-white transition-colors">Спонсорам</Link></li>
              <li><Link href="/news" className="hover:text-white transition-colors">Новости</Link></li>
              <li><Link href="/auth/register" className="hover:text-white transition-colors">Регистрация</Link></li>
              <li><Link href="/team" className="hover:text-white transition-colors">О команде</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/30">
          <p>© 2025 KazFilmFest. Все права защищены.</p>
          <p>Казахстан · Кино · Культурная дипломатия</p>
        </div>
      </div>
    </footer>
  )
}
