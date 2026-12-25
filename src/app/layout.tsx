import type { Metadata } from 'next'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ChatBot } from '@/components/chat/ChatBot'
import { Toaster } from 'react-hot-toast'
import { SITE_URL } from '@/lib/site'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

const playfair = Playfair_Display({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-display',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Канонический адрес каждой страницы — её собственный путь
  alternates: { canonical: './' },
  title: 'KazFilmFest — Кинофестивали Казахстана',
  description: 'Единая платформа кинофестивалей Казахстана. Участие, онлайн-трансляции, рейтинги фильмов, билеты.',
  keywords: ['кино', 'фестиваль', 'Казахстан', 'Алматы', 'Астана', 'кинофестиваль'],
  openGraph: {
    title: 'KazFilmFest — Кинофестивали Казахстана',
    description: 'Единая платформа кинофестивалей Казахстана. Участие, онлайн-трансляции, рейтинги фильмов, билеты.',
    siteName: 'KazFilmFest',
    locale: 'ru_KZ',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${playfair.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="font-body bg-surface text-dark antialiased">
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            var t = localStorage.getItem('theme');
            if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
              document.documentElement.classList.add('dark');
            }
          })();
        `}}/>
        <Providers>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <ChatBot />
          <Toaster position="bottom-left" toastOptions={{ duration: 4000 }} />
        </Providers>
        {/* Посещаемость и скорость страниц в Vercel: без cookie и без хранения IP,
            поэтому баннер согласия не нужен. Данные собираются, когда аналитика
            включена в настройках проекта Vercel */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
