'use client'
import { useState } from 'react'
import { Play, X, ThumbsUp, Globe } from 'lucide-react'
import { Comments } from '@/components/ui/Comments'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const STREAMS = [
  {
    id: '1', youtubeId: 'Z7iLEm8B_MM',
    title: 'Евразия IFF — Церемония открытия 2025',
    festival: 'Евразия IFF', date: 'Сентябрь 2025', status: 'live',
    description: 'Торжественная церемония открытия флагманского кинофестиваля Казахстана с красной дорожкой.',
    viewers: null, likes: 0,
    subtitles: {
      ru: ['Добро пожаловать на Евразия IFF 2025', 'Казахстанское кино — культурная дипломатия страны'],
      en: ['Welcome to Eurasia IFF 2025', "Kazakhstani cinema — the country's cultural diplomacy"],
      kz: ['Еуразия ХКФ 2025-ге қош келдіңіз', 'Қазақстан киносы — елдің мәдени дипломатиясы'],
    }
  },
  {
    id: '2', youtubeId: 'dQw4w9WgXcQ',
    title: 'Astana Eco Film — Показ «Балхаш»',
    festival: 'Astana Eco Film', date: '5 июня 2025', status: 'live',
    description: 'Документальный фильм Асель Нуркеновой об усыхании озера Балхаш. Победитель Гран-при.',
    viewers: 1240, likes: 214,
    subtitles: {
      ru: ['Озеро Балхаш теряет воду каждый год', 'Рыбаки, чьи предки жили у этих берегов — уходят'],
      en: ['Lake Balkhash loses water every year', 'Fishermen whose ancestors lived on these shores — are leaving'],
      kz: ['Балқаш көлі жыл сайын суын жоғалтады', 'Осы жағалауда өмір сүрген балықшылар — кетіп жатыр'],
    }
  },
  {
    id: '3', youtubeId: 'g4tpuu-Up90',
    title: 'Turan FF — Q&A с режиссёрами',
    festival: 'Turan Film Festival', date: '22 мая 2025', status: 'archive',
    description: 'Открытый разговор с режиссёрами конкурсной программы о тюркском кино и идентичности.',
    viewers: 3500, likes: 427,
    subtitles: {
      ru: ['Кино тюркского мира ищет свой голос', 'Мы рассказываем истории через степь и горы'],
      en: ['Turkic world cinema is finding its voice', 'We tell stories through steppe and mountains'],
      kz: ['Түркі әлемінің киносы өз дауысын табуда', 'Біз далалар мен таулар арқылы әңгімелер айтамыз'],
    }
  },
  {
    id: '4', youtubeId: 'BSoivbAy9pU',
    title: 'Astana IFF — Питчинг казахстанских проектов',
    festival: 'Astana IFF', date: '7 октября 2025', status: 'live',
    description: 'Финальный питчинг отобранных казахстанских кинопроектов перед международными продюсерами.',
    viewers: null, likes: 89,
    subtitles: {
      ru: ['Финальный питчинг. 8 проектов из Казахстана', 'Призовой фонд — 50 миллионов тенге'],
      en: ['Final pitch. 8 projects from Kazakhstan', 'Prize fund — 50 million tenge'],
      kz: ['Финалдық питчинг. Қазақстаннан 8 жоба', 'Жүлде қоры — 50 миллион теңге'],
    }
  },
]

type SubLang = 'off' | 'ru' | 'en' | 'kz'

function StreamCard({ stream }: { stream: typeof STREAMS[0] }) {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  const [subLang, setSubLang] = useState<SubLang>('off')
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(stream.likes)

  const toggleLike = () => {
    setLiked(l => !l)
    setLikeCount(c => liked ? c - 1 : c + 1)
    if (!liked) toast.success(t('likedToast'))
  }

  const currentSubs = subLang !== 'off' ? stream.subtitles[subLang] : null

  const STATUS_CONFIG = {
    live:     { label: t('live'),        cls: 'bg-red-500 text-white animate-pulse' },
    upcoming: { label: t('soon'),        cls: 'bg-amber-100 text-amber-700' },
    archive:  { label: t('archiveBadge'), cls: 'bg-gray-100 text-gray-600' },
  }
  const cfg = STATUS_CONFIG[stream.status as keyof typeof STATUS_CONFIG]

  return (
    <div className="card overflow-hidden animate-fadeInUp">
      {/* Thumbnail */}
      <div
        className="relative bg-dark aspect-video overflow-hidden cursor-pointer group"
        onClick={() => stream.status !== 'upcoming' && setOpen(true)}
      >
        <img
          src={`https://img.youtube.com/vi/${stream.youtubeId}/hqdefault.jpg`}
          alt={stream.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {stream.status !== 'upcoming' && (
            <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center">
              <Play size={22} className="text-dark ml-1"/>
            </div>
          )}
        </div>
        <div className="absolute top-3 left-3">
          <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
        </div>
        {stream.viewers && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded-lg">
            {stream.viewers.toLocaleString()} {stream.status === 'live' ? t('viewers') : t('views')}
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="text-xs text-[var(--muted)] mb-1">{stream.festival} · {stream.date}</div>
        <h3 className="font-display font-bold text-base leading-snug mb-2">{stream.title}</h3>
        <p className="text-sm text-[var(--muted)] mb-3 line-clamp-2">{stream.description}</p>

        <div className="flex items-center gap-2 flex-wrap">
          {stream.status !== 'upcoming'
            ? <button onClick={() => setOpen(true)} className="btn-primary text-sm">{t('watchNow')}</button>
            : <button onClick={() => toast.success(t('remindMe'))} className="btn-outline text-sm">{t('registerStream')}</button>
          }
          <button
            onClick={toggleLike}
            className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl transition-all active:scale-95 ${
              liked ? 'bg-brand-100 text-brand-600 font-semibold' : 'bg-[var(--surface)] text-[var(--muted)] hover:text-brand-600'
            }`}
          >
            <ThumbsUp size={14} className={liked ? 'fill-current' : ''}/>{likeCount}
          </button>
          <ShareButtons title={stream.title} className="ml-auto"/>
        </div>
      </div>

      {/* Player Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fadeIn"
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="bg-dark rounded-2xl overflow-hidden w-full max-w-4xl animate-scale-in">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <h2 className="text-white font-semibold text-sm truncate">{stream.title}</h2>
              <button onClick={() => setOpen(false)} className="text-white/60 hover:text-white transition-colors">
                <X size={18}/>
              </button>
            </div>

            <div className="relative aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${stream.youtubeId}?autoplay=1&cc_load_policy=1&hl=${lang}&cc_lang_pref=${lang}`}
                className="w-full h-full"
                allowFullScreen
                allow="autoplay; encrypted-media"
              />
            </div>

            {currentSubs && (
              <div className="relative">
                <div className="absolute bottom-4 left-0 right-0 text-center">
                  <div className="inline-block bg-black/80 text-white px-4 py-2 rounded-lg text-sm max-w-[80%]">
                    {currentSubs[Math.floor(Date.now() / 5000) % currentSubs.length]}
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-white/60 text-xs flex items-center gap-1">
                  <Globe size={11}/>{t('subtitles')}:
                </span>
                {(['off', 'ru', 'en', 'kz'] as SubLang[]).map(code => (
                  <button
                    key={code}
                    onClick={() => setSubLang(code)}
                    className={`text-xs px-2.5 py-1 rounded-lg transition-all ${
                      subLang === code ? 'bg-white text-dark font-semibold' : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {code === 'off' ? t('subtitlesOff') : code === 'ru' ? 'Русский' : code === 'en' ? 'English' : 'Қазақша'}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-4 pb-4 max-h-64 overflow-y-auto">
              <Comments streamId={stream.id}/>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function OnlinePage() {
  const { t } = useLang()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2">{t('onlineTitle')}</h1>
        <p className="text-[var(--muted)]">{t('onlineDesc')}</p>
      </div>

      {/* Featured live banner */}
      <div className="bg-dark text-white rounded-2xl p-6 mb-8 animate-fadeInUp stagger-1 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl"/>
        <div className="relative">
          <div className="badge bg-red-500 text-white mb-3 animate-pulse-glow">{t('liveNow')}</div>
          <h2 className="font-display text-2xl font-bold mb-2">{t('featuredLiveTitle')}</h2>
          <p className="text-white/60 mb-4">{t('featuredLiveDesc')}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => toast(t('openingPlayer'))}>
              <Play size={16}/>{t('watchNow')}
            </button>
            <button
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm font-semibold hover:bg-white/20 transition-all"
              onClick={() => toast.success(t('ticketAdded'))}
            >
              {t('buyOnlineTicket')} — 500 ₸
            </button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {STREAMS.map(s => <StreamCard key={s.id} stream={s}/>)}
      </div>

      <div className="mt-8 card p-6 text-center animate-fadeInUp">
        <Globe size={24} className="mx-auto text-brand-500 mb-2"/>
        <h3 className="font-display font-bold mb-1">{t('watchAnywhere')}</h3>
        <p className="text-[var(--muted)] text-sm mb-4">{t('onlineTicketDesc')}</p>
        <button onClick={() => toast.success(t('redirectPayment'))} className="btn-primary">
          {t('buyOnlineTicket')}
        </button>
      </div>
    </div>
  )
}
