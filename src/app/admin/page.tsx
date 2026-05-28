'use client'
import { useState } from 'react'
import { Users, Film, Calendar, BarChart2, Bell, CheckCircle, XCircle, Eye, Trash2, Plus, Settings } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import toast from 'react-hot-toast'

const STATS = [
  { label: 'Пользователей', value: '1 248', icon: Users, change: '+12%', color: 'text-blue-600 bg-blue-100' },
  { label: 'Фестивалей', value: '5', icon: Calendar, change: '+1', color: 'text-emerald-600 bg-emerald-100' },
  { label: 'Заявок', value: '347', icon: Film, change: '+34%', color: 'text-amber-600 bg-amber-100' },
  { label: 'Активных билетов', value: '892', icon: BarChart2, change: '+8%', color: 'text-violet-600 bg-violet-100' },
]

const MOCK_APPLICATIONS = [
  { id: 'a1', name: 'Асель Нуркенова', email: 'asel@mail.com', festival: 'Евразия IFF', film: 'Балхаш', status: 'PENDING', type: 'DIRECTOR', date: '2025-04-02' },
  { id: 'a2', name: 'Бауыржан Шакенов', email: 'baurzhan@cinema.kz', festival: 'Astana IFF', film: 'Степь зовёт', status: 'REVIEWING', type: 'DIRECTOR', date: '2025-04-01' },
  { id: 'a3', name: 'Дина Смаилова', email: 'dina@film.kz', festival: 'Almaty FF', film: null, status: 'APPROVED', type: 'AUDIENCE', date: '2025-03-28' },
  { id: 'a4', name: 'Марат Ахметов', email: 'marat@kz.com', festival: 'Turan FF', film: 'Ночи Алматы', status: 'REJECTED', type: 'DIRECTOR', date: '2025-03-25' },
]

const MOCK_USERS = [
  { id: 'u1', name: 'Айгерим Сейткали', email: 'user@kazfilmfest.kz', role: 'USER', city: 'Алматы', createdAt: '2025-03-01' },
  { id: 'u2', name: 'Асель Нуркенова', email: 'director@kazfilmfest.kz', role: 'USER', city: 'Алматы', createdAt: '2025-02-15' },
  { id: 'u3', name: 'Администратор', email: 'admin@kazfilmfest.kz', role: 'ADMIN', city: 'Астана', createdAt: '2024-01-01' },
]

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'Ожидает',   cls: 'status-pending' },
  REVIEWING: { label: 'Проверка',  cls: 'status-review' },
  APPROVED:  { label: 'Одобрена', cls: 'status-approved' },
  REJECTED:  { label: 'Отклонена', cls: 'status-rejected' },
}

type Tab = 'stats' | 'applications' | 'users' | 'festivals' | 'notifications'

export default function AdminPage() {
  const { t } = useLang()
  const [tab, setTab] = useState<Tab>('stats')
  const [apps, setApps] = useState(MOCK_APPLICATIONS)
  const [users, setUsers] = useState(MOCK_USERS)
  const [notifText, setNotifText] = useState('')

  const updateStatus = (id: string, status: string) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    toast.success(`Статус обновлён → ${STATUS_MAP[status]?.label}`)
  }

  const deleteUser = (id: string) => {
    if (!confirm('Удалить пользователя?')) return
    setUsers(prev => prev.filter(u => u.id !== id))
    toast('Пользователь удалён')
  }

  const sendNotif = () => {
    if (!notifText.trim()) return
    toast.success('Уведомление отправлено всем пользователям')
    setNotifText('')
  }

  const TABS = [
    { id: 'stats', label: 'Статистика', icon: BarChart2 },
    { id: 'applications', label: 'Заявки', icon: Film },
    { id: 'users', label: 'Пользователи', icon: Users },
    { id: 'festivals', label: 'Фестивали', icon: Calendar },
    { id: 'notifications', label: 'Уведомления', icon: Bell },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center gap-3 mb-8 animate-fadeInUp">
        <div className="w-10 h-10 rounded-xl bg-dark flex items-center justify-center">
          <Settings size={18} className="text-white"/>
        </div>
        <div>
          <h1 className="section-title">{t('adminTitle')}</h1>
          <p className="text-xs text-[var(--muted)]">Только для администраторов</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-8 animate-fadeInUp stagger-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id as Tab)}
            className={`admin-sidebar-item ${tab === id ? 'active' : ''}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      {/* Stats */}
      {tab === 'stats' && (
        <div className="animate-fadeIn">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {STATS.map((s, i) => {
              const Icon = s.icon
              return (
                <div key={s.label} className={`card p-5 animate-fadeInUp stagger-${i+1}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                    <Icon size={18}/>
                  </div>
                  <div className="font-display text-2xl font-bold">{s.value}</div>
                  <div className="text-xs text-[var(--muted)]">{s.label}</div>
                  <div className="text-xs text-emerald-600 font-medium mt-1">{s.change}</div>
                </div>
              )
            })}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="card p-5">
              <h3 className="font-display font-bold mb-4">Последние заявки</h3>
              {MOCK_APPLICATIONS.slice(0,3).map(a => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <div>
                    <p className="text-sm font-medium">{a.name}</p>
                    <p className="text-xs text-[var(--muted)]">{a.festival}</p>
                  </div>
                  <span className={STATUS_MAP[a.status].cls}>{STATUS_MAP[a.status].label}</span>
                </div>
              ))}
            </div>
            <div className="card p-5">
              <h3 className="font-display font-bold mb-4">Активность по месяцам</h3>
              {['Январь','Февраль','Март','Апрель','Май'].map((m, i) => (
                <div key={m} className="flex items-center gap-3 mb-2">
                  <span className="text-xs text-[var(--muted)] w-16">{m}</span>
                  <div className="flex-1 bg-[var(--surface)] rounded-full h-2">
                    <div className="bg-brand-500 h-2 rounded-full transition-all duration-700"
                      style={{width: `${[20,35,55,80,65][i]}%`}}/>
                  </div>
                  <span className="text-xs font-mono w-8">{[24,42,68,97,78][i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Applications */}
      {tab === 'applications' && (
        <div className="animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="pb-3 pr-4">Имя</th>
                  <th className="pb-3 pr-4">Фестиваль</th>
                  <th className="pb-3 pr-4">Фильм</th>
                  <th className="pb-3 pr-4">Статус</th>
                  <th className="pb-3 pr-4">Дата</th>
                  <th className="pb-3">Действия</th>
                </tr>
              </thead>
              <tbody>
                {apps.map(a => (
                  <tr key={a.id} className="border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{a.name}</p>
                      <p className="text-xs text-[var(--muted)]">{a.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{a.festival}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{a.film || '—'}</td>
                    <td className="py-3 pr-4"><span className={STATUS_MAP[a.status].cls}>{STATUS_MAP[a.status].label}</span></td>
                    <td className="py-3 pr-4 text-xs text-[var(--muted)]">{a.date}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        {a.status !== 'APPROVED' && (
                          <button onClick={() => updateStatus(a.id, 'APPROVED')}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors" title="Одобрить">
                            <CheckCircle size={15}/>
                          </button>
                        )}
                        {a.status !== 'REJECTED' && (
                          <button onClick={() => updateStatus(a.id, 'REJECTED')}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Отклонить">
                            <XCircle size={15}/>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="animate-fadeIn">
          <div className="flex justify-end mb-4">
            <button className="btn-primary text-sm"><Plus size={14}/>Добавить пользователя</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="pb-3 pr-4">Пользователь</th>
                  <th className="pb-3 pr-4">Роль</th>
                  <th className="pb-3 pr-4">Город</th>
                  <th className="pb-3 pr-4">Дата регистрации</th>
                  <th className="pb-3">Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-[var(--muted)]">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${u.role === 'ADMIN' ? 'bg-dark text-white' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                    </td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{u.city}</td>
                    <td className="py-3 pr-4 text-xs text-[var(--muted)]">{u.createdAt}</td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg text-[var(--muted)] hover:text-dark hover:bg-[var(--surface)] transition-colors">
                          <Eye size={14}/>
                        </button>
                        {u.role !== 'ADMIN' && (
                          <button onClick={() => deleteUser(u.id)}
                            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-red-50 transition-colors">
                            <Trash2 size={14}/>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Festivals */}
      {tab === 'festivals' && (
        <div className="animate-fadeIn">
          <div className="flex justify-end mb-4">
            <button className="btn-primary text-sm"><Plus size={14}/>Добавить фестиваль</button>
          </div>
          {['Евразия IFF','Astana IFF','Astana Eco Film','Turan Film Festival','Almaty Film Festival'].map((name, i) => (
            <div key={name} className={`card p-4 mb-3 flex items-center justify-between animate-fadeInUp stagger-${i+1}`}>
              <div>
                <p className="font-medium">{name}</p>
                <p className="text-xs text-[var(--muted)]">Активен · {['Алматы','Астана','Астана','Алматы','Алматы'][i]}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-outline text-xs py-1.5 px-3" onClick={() => toast('Редактирование фестиваля')}>Редактировать</button>
                <button className="text-xs text-red-500 hover:underline" onClick={() => toast('Удаление недоступно в демо')}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="animate-fadeIn max-w-lg">
          <h3 className="font-display font-bold mb-4">Отправить уведомление всем</h3>
          <textarea value={notifText} onChange={e => setNotifText(e.target.value)}
            placeholder="Текст уведомления..." rows={4}
            className="input-base resize-none mb-3"/>
          <button onClick={sendNotif} disabled={!notifText.trim()} className="btn-primary">
            <Bell size={14}/> Отправить всем пользователям
          </button>
          <p className="text-xs text-[var(--muted)] mt-2">Уведомление получат все {MOCK_USERS.length} зарегистрированных пользователя</p>
        </div>
      )}
    </div>
  )
}
