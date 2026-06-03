'use client'
// src/app/creators/CreatorsClient.tsx
import { useState, useCallback } from 'react'
import { MapPin, Film, Globe, Mail, X, Send, MessageCircle, Pencil, Plus, Trash2, Check } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const STATIC_CREATORS = [
  { id: 'c1', name: 'Асель Нуркенова', city: 'Алматы', speciality: 'Документальная режиссура', level: 'Профессионал', avatar: null, initials: 'АН', needs: ['Финансирование','Копродукция'], portfolio: 'https://vimeo.com', films: ['Балхаш (2024)','Аральское море (2022)'], bio: 'Документальный режиссёр, лауреат Astana Eco Film 2024.', lookingFor: 'Ищу европейского копродюсера', userType: 'creator' },
  { id: 'c2', name: 'Бауыржан Шакенов', city: 'Алматы', speciality: 'Игровое кино', level: 'Профессионал', avatar: null, initials: 'БШ', needs: ['Дистрибуция','Международные контакты'], portfolio: null, films: ['Степь зовёт (2024)','Номад (2021)'], bio: 'Режиссёр эпических драм. Победитель Turan Film Festival 2024.', lookingFor: 'Нужен международный дистрибьютор', userType: 'creator' },
  { id: 'c3', name: 'Дина Смаилова', city: 'Алматы', speciality: 'Короткометражное кино', level: 'Новичок', avatar: null, initials: 'ДС', needs: ['Менторство','Финансирование'], portfolio: null, films: ['Огни Алматы (2023)'], bio: 'Молодой режиссёр, выпускница КазНАИ 2022.', lookingFor: 'Ищу ментора', userType: 'creator' },
  { id: 'c4', name: 'Максат Алибеков', city: 'Астана', speciality: 'Документальное кино', level: 'Средний уровень', avatar: null, initials: 'МА', needs: ['Финансирование','Копродукция','Оборудование'], portfolio: 'https://youtube.com', films: ['Последние пастбища (2023)','Зима в степи (2021)'], bio: 'Документальный режиссёр и оператор из Астаны.', lookingFor: 'Нужен партнёр для съёмок', userType: 'creator' },
  { id: 'c5', name: 'Назгуль Сарикова', city: 'Шымкент', speciality: 'Анимация', level: 'Средний уровень', avatar: null, initials: 'НС', needs: ['Менторство','Финансирование'], portfolio: null, films: ['Қыз Жібек (анимация, 2024)'], bio: 'Аниматор и режиссёр из Шымкента.', lookingFor: 'Ищу студию-партнёра', userType: 'creator' },
  { id: 'c6', name: 'Сабира Тасова', city: 'Алматы', speciality: 'Сценарий', level: 'Профессионал', avatar: null, initials: 'СТ', needs: ['Копродукция','Дистрибуция'], portfolio: null, films: ['Прощай, Аральское море (2023)','Две реки (2022)'], bio: 'Сценарист и режиссёр. Лауреат Astana IFF 2023.', lookingFor: 'Готова к копродукции', userType: 'creator' },
]

const NEEDS_OPTIONS = ['Финансирование','Копродукция','Менторство','Дистрибуция','Оборудование','Международные контакты']
const SPECIALITIES = ['Кино','Документальная режиссура','Игровое кино','Анимация','Сценарий','Короткометражное кино']
const LEVELS = ['Новичок','Средний уровень','Профессионал']
const USER_TYPES = [
  { value: 'creator', label: '🎬 Автор', desc: 'Режиссёр, сценарист, аниматор' },
  { value: 'sponsor', label: '💼 Спонсор', desc: 'Компания или меценат' },
  { value: 'viewer', label: '👁 Зритель', desc: 'Любитель кино' },
]

const NEEDS_COLORS: Record<string, string> = {
  'Финансирование': 'bg-amber-50 text-amber-700',
  'Копродукция': 'bg-blue-50 text-blue-700',
  'Менторство': 'bg-emerald-50 text-emerald-700',
  'Дистрибуция': 'bg-violet-50 text-violet-700',
  'Оборудование': 'bg-rose-50 text-rose-700',
  'Международные контакты': 'bg-sky-50 text-sky-700',
}

const USER_TYPE_BADGE: Record<string, string> = {
  creator: 'bg-brand-50 text-brand-700',
  sponsor: 'bg-amber-50 text-amber-700',
  viewer: 'bg-gray-100 text-gray-600',
}
const USER_TYPE_LABEL: Record<string, string> = {
  creator: '🎬 Автор',
  sponsor: '💼 Спонсор',
  viewer: '👁 Зритель',
}

function AvatarCircle({ avatar, initials, name, size = 'md' }: { avatar?: string | null; initials?: string | null; name: string; size?: 'md' | 'lg' }) {
  if (avatar && avatar.startsWith('http')) {
    return <img src={avatar} alt={name} className="w-12 h-12 rounded-2xl object-cover" />
  }
  return (
    <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 font-display font-bold flex items-center justify-center shrink-0 text-lg">
      {initials || name?.charAt(0)}
    </div>
  )
}

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
function EditProfileModal({ creator, onClose, onSaved }: { creator: any; onClose: () => void; onSaved: (updated: any) => void }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: creator.name || '',
    city: creator.city || '',
    bio: creator.bio || '',
    speciality: creator.speciality || 'Кино',
    level: creator.level || 'Новичок',
    needs: creator.needs || [] as string[],
    portfolio: creator.portfolio || '',
    lookingFor: creator.lookingFor || '',
    films: (creator.films || []) as string[],
    userType: creator.userType || 'creator',
  })

  const [newFilm, setNewFilm] = useState('')

  const toggleNeed = (n: string) => {
    setForm(f => ({
      ...f,
      needs: f.needs.includes(n) ? f.needs.filter((x: string) => x !== n) : [...f.needs, n],
    }))
  }

  const addFilm = () => {
    const trimmed = newFilm.trim()
    if (!trimmed) return
    setForm(f => ({ ...f, films: [...f.films, trimmed] }))
    setNewFilm('')
  }

  const removeFilm = (i: number) => {
    setForm(f => ({ ...f, films: f.films.filter((_: string, idx: number) => idx !== i) }))
  }

  const save = async () => {
    if (!form.name.trim()) { toast.error('Введите имя'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/creators/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Профиль сохранён')
        onSaved({ ...creator, ...form })
        router.refresh()
        onClose()
      } else {
        toast.error(data.error || 'Ошибка сохранения')
      }
    } catch {
      toast.error('Ошибка сети')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)] sticky top-0 bg-white z-10">
          <h2 className="font-display font-bold text-lg">Редактировать профиль</h2>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-dark"><X size={18}/></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Тип пользователя */}
          <div>
            <p className="text-xs font-semibold text-[var(--muted)] mb-2">Я ЯВЛЯЮСЬ</p>
            <div className="grid grid-cols-3 gap-2">
              {USER_TYPES.map(ut => (
                <button
                  key={ut.value}
                  onClick={() => setForm(f => ({ ...f, userType: ut.value }))}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    form.userType === ut.value
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-[var(--border)] hover:border-brand-200'
                  }`}
                >
                  <div className="font-bold text-sm">{ut.label}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">{ut.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Имя и город */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--muted)] block mb-1">ИМЯ</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-base text-sm w-full"
                placeholder="Ваше имя"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--muted)] block mb-1">ГОРОД</label>
              <input
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="input-base text-sm w-full"
                placeholder="Алматы"
              />
            </div>
          </div>

          {/* Био */}
          <div>
            <label className="text-xs font-semibold text-[var(--muted)] block mb-1">О СЕБЕ</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              rows={3}
              className="input-base text-sm resize-none w-full"
              placeholder="Расскажите о себе..."
            />
          </div>

          {/* Специальность и уровень — только для авторов */}
          {form.userType === 'creator' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[var(--muted)] block mb-1">СПЕЦИАЛЬНОСТЬ</label>
                <select
                  value={form.speciality}
                  onChange={e => setForm(f => ({ ...f, speciality: e.target.value }))}
                  className="select-base text-sm w-full"
                >
                  {SPECIALITIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--muted)] block mb-1">УРОВЕНЬ</label>
                <select
                  value={form.level}
                  onChange={e => setForm(f => ({ ...f, level: e.target.value }))}
                  className="select-base text-sm w-full"
                >
                  {LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Что ищет */}
          <div>
            <label className="text-xs font-semibold text-[var(--muted)] block mb-2">ЧТО ИЩЕТЕ</label>
            <div className="flex flex-wrap gap-2">
              {NEEDS_OPTIONS.map(n => (
                <button
                  key={n}
                  onClick={() => toggleNeed(n)}
                  className={`badge cursor-pointer transition-all ${
                    form.needs.includes(n)
                      ? (NEEDS_COLORS[n] || 'bg-gray-100 text-gray-600') + ' ring-2 ring-offset-1 ring-current'
                      : 'bg-[var(--surface)] text-[var(--muted)] hover:bg-gray-100'
                  }`}
                >
                  {form.needs.includes(n) && <Check size={10} className="mr-1"/>}
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Запрос / lookingFor */}
          <div>
            <label className="text-xs font-semibold text-[var(--muted)] block mb-1">МОЙ ЗАПРОС (виден другим)</label>
            <textarea
              value={form.lookingFor}
              onChange={e => setForm(f => ({ ...f, lookingFor: e.target.value }))}
              rows={2}
              className="input-base text-sm resize-none w-full"
              placeholder="Например: ищу копродюсера для нового проекта..."
            />
          </div>

          {/* Фильмы — только для авторов */}
          {form.userType === 'creator' && (
            <div>
              <label className="text-xs font-semibold text-[var(--muted)] block mb-2">МОИ ФИЛЬМЫ</label>
              <div className="space-y-2 mb-2">
                {form.films.map((film: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 bg-[var(--surface)] rounded-lg px-3 py-2">
                    <Film size={12} className="text-[var(--muted)] shrink-0"/>
                    <span className="text-sm flex-1">{film}</span>
                    <button onClick={() => removeFilm(i)} className="text-[var(--muted)] hover:text-red-500 transition-colors">
                      <Trash2 size={13}/>
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newFilm}
                  onChange={e => setNewFilm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addFilm()}
                  className="input-base text-sm flex-1"
                  placeholder="Название фильма (2024)"
                />
                <button onClick={addFilm} className="btn-primary text-sm px-3 py-2">
                  <Plus size={14}/>
                </button>
              </div>
            </div>
          )}

          {/* Портфолио */}
          <div>
            <label className="text-xs font-semibold text-[var(--muted)] block mb-1">ССЫЛКА НА ПОРТФОЛИО</label>
            <input
              value={form.portfolio}
              onChange={e => setForm(f => ({ ...f, portfolio: e.target.value }))}
              className="input-base text-sm w-full"
              placeholder="https://vimeo.com/yourname"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-ghost flex-1 text-sm">Отмена</button>
            <button onClick={save} disabled={saving} className="btn-primary flex-1 text-sm">
              {saving ? 'Сохраняю...' : 'Сохранить'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── View Modal ───────────────────────────────────────────────────────────────
function CreatorModal({ creator, onClose, onEdit }: { creator: any; onClose: () => void; onEdit?: () => void }) {
  const { data: session } = useSession()
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const isOwn = session?.user?.id === creator.id
  const isStatic = ['c1','c2','c3','c4','c5','c6'].includes(creator.id)

  const send = async () => {
    if (!msg.trim()) { toast.error('Напишите сообщение'); return }
    if (!session?.user) { toast.error('Войдите чтобы написать автору'); return }
    if (isStatic) { setSent(true); toast.success(`Сообщение отправлено ${creator.name}`); return }

    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId: creator.id, text: msg }),
      })
      const data = await res.json()
      if (res.ok) { setSent(true); toast.success(`Сообщение отправлено ${creator.name}`) }
      else toast.error(data.error || 'Ошибка отправки')
    } catch (e) { 
  console.error('Ошибка отправки:', e)
  toast.error('Ошибка: ' + (e as Error).message) 
}
    finally { setSending(false) }
  }

  const userType = creator.userType || 'creator'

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
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold">{creator.name}</h2>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${USER_TYPE_BADGE[userType] || 'bg-gray-100 text-gray-600'}`}>
                  {USER_TYPE_LABEL[userType] || userType}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">{creator.speciality} · {creator.city}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOwn && (
              <button
                onClick={onEdit}
                className="flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg font-medium transition-colors"
              >
                <Pencil size={12}/>Редактировать
              </button>
            )}
            <button onClick={onClose} className="text-[var(--muted)] hover:text-dark"><X size={18}/></button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {creator.bio && <p className="text-sm leading-relaxed">{creator.bio}</p>}

          {(creator.films || []).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[var(--muted)] mb-2">ФИЛЬМЫ</p>
              <div className="flex flex-wrap gap-2">
                {creator.films.map((f: string) => (
                  <span key={f} className="flex items-center gap-1 text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-1 rounded-lg">
                    <Film size={10}/>{f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(creator.needs || []).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[var(--muted)] mb-2">ИЩЕТ</p>
              <div className="flex flex-wrap gap-1">
                {creator.needs.map((n: string) => (
                  <span key={n} className={`badge ${NEEDS_COLORS[n] || 'bg-gray-100 text-gray-600'}`}>{n}</span>
                ))}
              </div>
            </div>
          )}

          {creator.lookingFor && (
            <div className="bg-brand-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-brand-700 mb-1">💬 Запрос</p>
              <p className="text-sm text-brand-800">{creator.lookingFor}</p>
            </div>
          )}

          {creator.portfolio && (
            <a href={creator.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-brand-500 hover:underline">
              <Globe size={13}/>Портфолио
            </a>
          )}

          {/* Написать — скрыть если это твой профиль */}
          {!isOwn && (
            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-sm font-medium mb-3 flex items-center gap-1.5">
                <Mail size={14}/>Написать
              </p>
              {!session?.user ? (
                <div className="text-center py-3 bg-[var(--surface)] rounded-xl">
                  <p className="text-sm text-[var(--muted)] mb-2">Войдите чтобы написать</p>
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
                    {!isStatic && (
                      <Link href="/my-messages" className="text-xs text-brand-500 hover:underline flex items-center gap-1">
                        <MessageCircle size={11}/>Все переписки
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-emerald-700 font-medium mb-1">✓ Сообщение отправлено!</p>
                  <Link href="/my-messages" className="text-xs text-brand-500 hover:underline flex items-center gap-1 justify-center">
                    <MessageCircle size={11}/>Открыть переписку
                  </Link>
                </div>
              )}
            </div>
          )}

          <ShareButtons title={`${creator.name} — на KazFilmFest`}/>
        </div>
      </div>
    </div>
  )
}

// ─── Main Client ──────────────────────────────────────────────────────────────
export function CreatorsClient({ creators: dbCreators }: { creators: any[] }) {
  const { t } = useLang()
  const { data: session } = useSession()

  const allCreators = dbCreators

  const [creatorsList, setCreatorsList] = useState(allCreators)
  const [selected, setSelected] = useState<any | null>(null)
  const [editing, setEditing] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const specialities = ['all', ...SPECIALITIES]
  const filtered = creatorsList
    .filter(c => filter === 'all' || c.speciality === filter)
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.speciality.toLowerCase().includes(search.toLowerCase()))

  const handleSaved = useCallback((updated: any) => {
    setCreatorsList(list => list.map(c => c.id === updated.id ? { ...c, ...updated } : c))
    setSelected((prev: any) => prev?.id === updated.id ? { ...prev, ...updated } : prev)
  }, [])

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
        {filtered.map((creator, i) => {
          const isOwn = session?.user?.id === creator.id
          const userType = creator.userType || 'creator'
          return (
            <div
              key={creator.id}
              className={`card-hover p-5 cursor-pointer animate-fadeInUp stagger-${Math.min(i+1,6)} ${isOwn ? 'ring-2 ring-brand-300' : ''}`}
              onClick={() => { setSelected(creator); setEditing(false) }}
            >
              <div className="flex items-center gap-3 mb-3">
                <AvatarCircle avatar={creator.avatar} initials={creator.initials} name={creator.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-display font-bold leading-snug truncate">{creator.name}</h3>
                    {isOwn && <span className="text-xs bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full shrink-0">Вы</span>}
                  </div>
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1"><MapPin size={10}/>{creator.city}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs font-semibold text-brand-600">{creator.speciality}</p>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${USER_TYPE_BADGE[userType] || 'bg-gray-100 text-gray-600'}`}>
                  {USER_TYPE_LABEL[userType]}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)] mb-3 line-clamp-2">{creator.bio}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {(creator.needs || []).slice(0,3).map((n: string) => (
                  <span key={n} className={`badge text-xs ${NEEDS_COLORS[n] || 'bg-gray-100 text-gray-600'}`}>{n}</span>
                ))}
                 {creator.lookingFor && (
              <span className="badge text-xs bg-gray-100 text-gray-600 truncate max-w-[150px]">
                {creator.lookingFor}
                </span>
              )}
              </div>
              <button className="text-xs text-brand-500 font-medium hover:underline">{t('creatorView')} →</button>
            </div>
          )
        })}
      </div>

      {selected && !editing && (
        <CreatorModal
          creator={selected}
          onClose={() => setSelected(null)}
          onEdit={() => setEditing(true)}
        />
      )}

      {selected && editing && (
        <EditProfileModal
          creator={selected}
          onClose={() => setEditing(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
