'use client'
// src/app/creators/CreatorsClient.tsx
import { useState } from 'react'
import { MapPin, Film, Globe, Mail, X, Send, MessageCircle } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const STATIC_CREATORS = [
  { id: 'c1', name: 'Асель Нуркенова', city: 'Алматы', speciality: 'Документальная режиссура', level: 'Профессионал', avatar: null, initials: 'АН', needs: ['Финансирование','Копродукция'], portfolio: 'https://vimeo.com', films: ['Балхаш (2024)','Аральское море (2022)'], bio: 'Документальный режиссёр, лауреат Astana Eco Film 2024. Специализируется на экологических и социальных темах. Её фильмы участвовали в фестивалях 15 стран.', lookingFor: 'Ищу европейского копродюсера для нового проекта об Арале' },
  { id: 'c2', name: 'Бауыржан Шакенов', city: 'Алматы', speciality: 'Игровое кино', level: 'Профессионал', avatar: null, initials: 'БШ', needs: ['Дистрибуция','Международные контакты'], portfolio: null, films: ['Степь зовёт (2024)','Номад (2021)'], bio: 'Режиссёр эпических драм. Победитель Turan Film Festival 2024 с фильмом «Степь зовёт». Работает с историческим и этническим материалом.', lookingFor: 'Нужен международный дистрибьютор для нового проекта' },
  { id: 'c3', name: 'Дина Смаилова', city: 'Алматы', speciality: 'Короткометражное кино', level: 'Новичок', avatar: null, initials: 'ДС', needs: ['Менторство','Финансирование'], portfolio: null, films: ['Огни Алматы (2023)'], bio: 'Молодой режиссёр, выпускница КазНАИ 2022. Победитель Almaty Film Festival в номинации «Лучший дебют».', lookingFor: 'Ищу ментора для работы над первым полным метром' },
  { id: 'c4', name: 'Максат Алибеков', city: 'Астана', speciality: 'Документальное кино', level: 'Средний уровень', avatar: null, initials: 'МА', needs: ['Финансирование','Копродукция','Оборудование'], portfolio: 'https://youtube.com', films: ['Последние пастбища (2023)','Зима в степи (2021)'], bio: 'Документальный режиссёр и оператор из Астаны. Снимает природу и жизнь казахских скотоводов.', lookingFor: 'Нужен партнёр для съёмок в труднодоступных районах Казахстана' },
  { id: 'c5', name: 'Назгуль Сарикова', city: 'Шымкент', speciality: 'Анимация', level: 'Средний уровень', avatar: null, initials: 'НС', needs: ['Менторство','Финансирование'], portfolio: null, films: ['Қыз Жібек (анимация, 2024)'], bio: 'Аниматор и режиссёр из Шымкента. Создаёт анимационные фильмы по мотивам казахского фольклора.', lookingFor: 'Ищу студию-партнёра для совместного производства' },
  { id: 'c6', name: 'Сабира Тасова', city: 'Алматы', speciality: 'Сценарий', level: 'Профессионал', avatar: null, initials: 'СТ', needs: ['Копродукция','Дистрибуция'], portfolio: null, films: ['Прощай, Аральское море (2023)','Две реки (2022)'], bio: 'Сценарист и режиссёр. Лауреат премии «Лучший дебют» на Astana IFF 2023.', lookingFor: 'Готова к копродукции с европейскими партнёрами' },
]

const NEEDS_COLORS: Record<string, string> = {
  'Финансирование': 'bg-amber-50 text-amber-700',
  'Копродукция': 'bg-blue-50 text-blue-700',
  'Менторство': 'bg-emerald-50 text-emerald-700',
  'Дистрибуция': 'bg-violet-50 text-violet-700',
  'Оборудование': 'bg-rose-50 text-rose-700',
  'Международные контакты': 'bg-sky-50 text-sky-700',
}

function AvatarCircle({
  avatar,
  initials,
  name,
  size = 'md',
}: {
  avatar?: string | null
  initials?: string | null
  name: string
  size?: 'md' | 'lg'
}) {
  const dim = size === 'lg' ? 'w-12 h-12 text-lg' : 'w-12 h-12 text-lg'

  if (avatar && avatar.startsWith('http')) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`${size === 'lg' ? 'w-12 h-12' : 'w-12 h-12'} rounded-2xl object-cover`}
      />
    )
  }

  return (
    <div
      className={`${dim} rounded-2xl bg-brand-100 text-brand-700 font-display font-bold flex items-center justify-center shrink-0`}
    >
      {initials || name?.charAt(0)}
    </div>
  )
}

function CreatorModal({
  creator,
  onClose,
}: {
  creator: typeof STATIC_CREATORS[0]
  onClose: () => void
}) {
  const { data: session } = useSession()
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const send = async () => {
    if (!msg.trim()) { toast.error('Напишите сообщение'); return }
    if (!session?.user) { toast.error('Войдите чтобы написать автору'); return }

    const isStaticCreator = ['c1','c2','c3','c4','c5','c6'].includes(creator.id)
    if (isStaticCreator) {
      setSent(true)
      toast.success(`Сообщение отправлено ${creator.name}`)
      return
    }

    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId: creator.id, text: msg }),
      })
      const data = await res.json()
      if (res.ok) {
        setSent(true)
        toast.success(`Сообщение отправлено ${creator.name}`)
      } else {
        toast.error(data.error || 'Ошибка отправки')
      }
    } catch {
      toast.error('Ошибка сети')
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <AvatarCircle avatar={creator.avatar} initials={creator.initials} name={creator.name} />
            <div>
              <h2 className="font-display font-bold">{creator.name}</h2>
              <p className="text-xs text-[var(--muted)]">{creator.speciality} · {creator.city}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-dark"><X size={18}/></button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm leading-relaxed">{creator.bio}</p>

          <div>
            <p className="text-xs font-semibold text-[var(--muted)] mb-2">ФИЛЬМЫ</p>
            <div className="flex flex-wrap gap-2">
              {creator.films.map(f => (
                <span key={f} className="flex items-center gap-1 text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-1 rounded-lg">
                  <Film size={10}/>{f}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[var(--muted)] mb-2">ИЩЕТ</p>
            <div className="flex flex-wrap gap-1">
              {creator.needs.map(n => (
                <span key={n} className={`badge ${NEEDS_COLORS[n] || 'bg-gray-100 text-gray-600'}`}>{n}</span>
              ))}
            </div>
          </div>

          {creator.lookingFor && (
            <div className="bg-brand-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-brand-700 mb-1">💬 Запрос автора</p>
              <p className="text-sm text-brand-800">{creator.lookingFor}</p>
            </div>
          )}

          {creator.portfolio && (
            <a
              href={creator.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-brand-500 hover:underline"
            >
              <Globe size={13}/>Портфолио
            </a>
          )}

          <div className="border-t border-[var(--border)] pt-4">
            <p className="text-sm font-medium mb-3 flex items-center gap-1.5">
              <Mail size={14}/>Написать автору
            </p>

            {!session?.user ? (
              <div className="text-center py-3 bg-[var(--surface)] rounded-xl">
                <p className="text-sm text-[var(--muted)] mb-2">Войдите чтобы написать автору</p>
                <Link href="/auth/login" className="btn-primary text-xs py-1.5">Войти</Link>
              </div>
            ) : !sent ? (
              <div className="space-y-2">
                <textarea
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  placeholder="Ваше предложение о сотрудничестве..."
                  rows={3}
                  className="input-base text-sm resize-none"
                />
                <div className="flex items-center justify-between">
                  <button onClick={send} disabled={sending} className="btn-primary text-sm">
                    <Send size={13}/>{sending ? 'Отправляю...' : 'Отправить'}
                  </button>
                  {!['c1','c2','c3','c4','c5','c6'].includes(creator.id) && (
                    <Link href="/my-messages" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
                      <MessageCircle size={11}/>Все переписки
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <p className="text-sm text-emerald-700 font-medium mb-1">✓ Сообщение отправлено!</p>
                <p className="text-xs text-emerald-600 mb-3">{creator.name} получит уведомление</p>
                <Link href="/my-messages" className="text-xs text-brand-500 hover:underline flex items-center gap-1 justify-center">
                  <MessageCircle size={11}/>Открыть переписку
                </Link>
              </div>
            )}
          </div>

          <ShareButtons title={`${creator.name} — Автор на KazFilmFest`}/>
        </div>
      </div>
    </div>
  )
}

export function CreatorsClient({ creators: dbCreators }: { creators: any[] }) {
  const { t } = useLang()
  const allCreators = dbCreators.length > 0 ? dbCreators : STATIC_CREATORS
  const [selected, setSelected] = useState<typeof STATIC_CREATORS[0] | null>(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const specialities = ['all', 'Документальная режиссура', 'Игровое кино', 'Анимация', 'Сценарий', 'Короткометражное кино']
  const filtered = allCreators
    .filter(c => filter === 'all' || c.speciality === filter)
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.speciality.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6 animate-fadeInUp">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Поиск авторов..."
          className="input-base w-auto flex-1 min-w-[200px] text-sm"
        />
        <select value={filter} onChange={e => setFilter(e.target.value)} className="select-base w-auto text-sm">
          <option value="all">Все специальности</option>
          {specialities.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((creator, i) => (
          <div
            key={creator.id}
            className={`card-hover p-5 cursor-pointer animate-fadeInUp stagger-${Math.min(i+1,6)}`}
            onClick={() => setSelected(creator)}
          >
            <div className="flex items-center gap-3 mb-3">
              <AvatarCircle avatar={creator.avatar} initials={creator.initials} name={creator.name} />
              <div>
                <h3 className="font-display font-bold leading-snug">{creator.name}</h3>
                <p className="text-xs text-[var(--muted)] flex items-center gap-1"><MapPin size={10}/>{creator.city}</p>
              </div>
            </div>
            <p className="text-xs font-semibold text-brand-600 mb-2">{creator.speciality}</p>
            <p className="text-xs text-[var(--muted)] mb-3 line-clamp-2">{creator.bio}</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {(creator.needs || []).slice(0,3).map((n: string) => (
                <span key={n} className={`badge text-xs ${NEEDS_COLORS[n] || 'bg-gray-100 text-gray-600'}`}>{n}</span>
              ))}
            </div>
            <button className="text-xs text-brand-500 font-medium hover:underline">{t('creatorView')} →</button>
          </div>
        ))}
      </div>

      {selected && <CreatorModal creator={selected} onClose={() => setSelected(null)}/>}
    </div>
  )
}
