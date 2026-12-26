'use client'
import { useState, useEffect, useCallback } from 'react'
import { Users, Film, Calendar, BarChart2, Bell, CheckCircle, XCircle, Trash2, Settings, RefreshCw, Star, Building2, UserCheck, Ticket, HardDrive } from 'lucide-react'
import toast from 'react-hot-toast'
import { AnalyticsPanel } from '@/components/admin/AnalyticsPanel'

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'Ожидает',   cls: 'status-pending' },
  REVIEWING: { label: 'Проверка',  cls: 'status-review' },
  APPROVED:  { label: 'Одобрена',  cls: 'status-approved' },
  REJECTED:  { label: 'Отклонена', cls: 'status-rejected' },
}

type Tab = 'stats' | 'applications' | 'users' | 'festivals' | 'notifications' | 'sponsors' | 'tickets' | 'storage'

function formatMb(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1)} МБ`
}

// Перенос личных файлов, загруженных до приватного хранилища: фильмы заявок,
// вложения переписки и субтитры уезжают из публичного бакета в приватный
function StorageTab() {
  const [plan, setPlan] = useState<any>(null)
  const [result, setResult] = useState<any>(null)
  const [busy, setBusy] = useState(false)

  const loadPlan = useCallback(() => {
    fetch('/api/admin/storage')
      .then(r => r.json())
      .then(setPlan)
      .catch(() => toast.error('Ошибка загрузки'))
  }, [])

  useEffect(() => { loadPlan() }, [loadPlan])

  const migrate = async () => {
    if (!confirm('Перенести личные файлы в приватное хранилище? Старые публичные ссылки на них перестанут работать.')) return
    setBusy(true)
    try {
      const res = await fetch('/api/admin/storage', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult(data)
      toast.success(`Перенесено файлов: ${data.moved}`)
      loadPlan()
    } catch (e: any) {
      toast.error(e.message || 'Ошибка')
    } finally {
      setBusy(false)
    }
  }

  if (!plan) return <p className="text-sm text-[var(--muted)]">Загрузка...</p>
  if (plan.error) return <p className="text-sm text-red-600">{plan.error}</p>

  return (
    <div className="animate-fadeIn max-w-xl space-y-4">
      <div className="card p-5">
        <h2 className="font-semibold mb-2">Личные файлы в публичном хранилище</h2>
        <p className="text-sm text-[var(--muted)] mb-4">
          Фильмы из заявок, вложения переписки и субтитры, загруженные до приватного хранилища.
          После переноса файлы заявок увидят только их авторы и админы, а вложения — только участники переписки.
        </p>
        <ul className="text-sm space-y-1 mb-4">
          <li>Файлов: <b>{plan.files}</b> ({formatMb(plan.bytes)})</li>
          <li>Заявок со ссылками на них: <b>{plan.applications}</b></li>
          <li>Сообщений с вложениями: <b>{plan.messages}</b></li>
        </ul>
        <button onClick={migrate} disabled={busy || (plan.files === 0 && plan.applications === 0 && plan.messages === 0)} className="btn-primary">
          {busy ? <RefreshCw size={14} className="animate-spin"/> : <HardDrive size={14}/>}
          {busy ? 'Переносим...' : 'Перенести в приватное хранилище'}
        </button>
      </div>
      {result && (
        <div className="card p-5 text-sm">
          <p>Перенесено файлов: <b>{result.moved}</b>, обновлено заявок: <b>{result.applications}</b>, сообщений: <b>{result.messages}</b></p>
          {result.failed?.length > 0 && (
            <p className="text-red-600 mt-2">Не удалось перенести: {result.failed.join(', ')}. Запустите перенос ещё раз.</p>
          )}
        </div>
      )}
    </div>
  )
}

const TICKET_STATUS: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'Ждёт оплаты', cls: 'status-pending' },
  PAID:      { label: 'Оплачен',     cls: 'status-approved' },
  CANCELLED: { label: 'Отменён',     cls: 'status-rejected' },
}

// Оплата идёт переводом по QR, поэтому её подтверждает администратор:
// только после этого покупатель получает QR-код для входа
function TicketsTab() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/tickets')
      .then(r => r.json())
      .then(setTickets)
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error()
      setTickets(prev => prev.map(tk => tk.id === id ? { ...tk, status } : tk))
      toast.success(status === 'PAID' ? 'Оплата подтверждена' : 'Статус обновлён')
    } catch { toast.error('Ошибка') }
  }

  if (loading) return <p className="text-sm text-[var(--muted)]">Загрузка...</p>
  if (!tickets.length) return <p className="text-sm text-[var(--muted)]">Билетов пока нет</p>

  return (
    <div className="animate-fadeIn overflow-x-auto">
      <p className="text-xs text-[var(--muted)] mb-4">
        Сверьте перевод с суммой и номером брони в комментарии, затем подтвердите оплату.
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
            <th className="pb-3 pr-4">Бронь</th>
            <th className="pb-3 pr-4">Покупатель</th>
            <th className="pb-3 pr-4">Фестиваль</th>
            <th className="pb-3 pr-4">Сумма</th>
            <th className="pb-3 pr-4">Дата</th>
            <th className="pb-3 pr-4">Статус</th>
            <th className="pb-3">Действия</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(tk => {
            const st = TICKET_STATUS[tk.status] ?? { label: tk.status, cls: 'status-pending' }
            return (
              <tr key={tk.id} className="border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
                <td className="py-3 pr-4">
                  <p className="font-mono text-xs font-medium">{tk.id}</p>
                  <p className="text-xs text-[var(--muted)]">{tk.type}</p>
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium">{tk.user?.name}</p>
                  <p className="text-xs text-[var(--muted)]">{tk.user?.email}</p>
                </td>
                <td className="py-3 pr-4 text-[var(--muted)]">{tk.festival?.name}</td>
                <td className="py-3 pr-4 font-medium">{Number(tk.price).toLocaleString('ru')} ₸</td>
                <td className="py-3 pr-4 text-xs text-[var(--muted)]">
                  {new Date(tk.createdAt).toLocaleDateString('ru')}
                </td>
                <td className="py-3 pr-4"><span className={st.cls}>{st.label}</span></td>
                <td className="py-3">
                  <div className="flex items-center gap-1">
                    {tk.status !== 'PAID' && (
                      <button onClick={() => updateStatus(tk.id, 'PAID')}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors" title="Оплата получена">
                        <CheckCircle size={15}/>
                      </button>
                    )}
                    {tk.status !== 'CANCELLED' && (
                      <button onClick={() => updateStatus(tk.id, 'CANCELLED')}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Отменить">
                        <XCircle size={15}/>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function SponsorApplicationsTab() {
  const [sponsors, setSponsors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/sponsors')
      .then(r => r.json())
      .then(setSponsors)
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/admin/sponsors', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error()
      setSponsors(prev => prev.map(s => s.id === id ? { ...s, status } : s))
      toast.success('Статус обновлён')
    } catch { toast.error('Ошибка') }
  }

  if (loading) return <p className="text-sm text-[var(--muted)]">Загрузка...</p>
  if (!sponsors.length) return <p className="text-sm text-[var(--muted)]">Заявок от спонсоров нет</p>

  return (
    <div className="animate-fadeIn overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
            <th className="pb-3 pr-4">Компания</th>
            <th className="pb-3 pr-4">Контакт</th>
            <th className="pb-3 pr-4">Пакет</th>
            <th className="pb-3 pr-4">Дата</th>
            <th className="pb-3 pr-4">Статус</th>
            <th className="pb-3">Действия</th>
          </tr>
        </thead>
        <tbody>
          {sponsors.map(s => (
            <tr key={s.id} className="border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
              <td className="py-3 pr-4">
                <p className="font-medium">{s.company}</p>
                <p className="text-xs text-[var(--muted)]">{s.email}</p>
              </td>
              <td className="py-3 pr-4 text-[var(--muted)]">
                <p>{s.contactName || '—'}</p>
                <p className="text-xs">{s.phone || ''}</p>
              </td>
              <td className="py-3 pr-4 text-[var(--muted)]">{s.tier}</td>
              <td className="py-3 pr-4 text-xs text-[var(--muted)]">
                {new Date(s.createdAt).toLocaleDateString('ru')}
              </td>
              <td className="py-3 pr-4">
                <span className={
                  s.status === 'APPROVED' ? 'status-approved' :
                  s.status === 'REJECTED' ? 'status-rejected' : 'status-pending'
                }>{s.status}</span>
              </td>
              <td className="py-3">
                <div className="flex items-center gap-1">
                  {s.status !== 'APPROVED' && (
                    <button onClick={() => updateStatus(s.id, 'APPROVED')}
                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors" title="Одобрить">
                      <CheckCircle size={15}/>
                    </button>
                  )}
                  {s.status !== 'REJECTED' && (
                    <button onClick={() => updateStatus(s.id, 'REJECTED')}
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
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('stats')
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any>(null)
  const [apps, setApps] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [festivals, setFestivals] = useState<any[]>([])
  const [notifTitle, setNotifTitle] = useState('')
  const [notifText, setNotifText] = useState('')
  const [sending, setSending] = useState(false)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/stats')
      setStats(await res.json())
    } catch { toast.error('Ошибка загрузки статистики') }
    setLoading(false)
  }, [])

  const fetchApps = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/applications')
      setApps(await res.json())
    } catch { toast.error('Ошибка загрузки заявок') }
    setLoading(false)
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      setUsers(await res.json())
    } catch { toast.error('Ошибка загрузки пользователей') }
    setLoading(false)
  }, [])

  const fetchFestivals = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/festivals')
      const data = await res.json()
      setFestivals(data.festivals || data)
    } catch { toast.error('Ошибка загрузки фестивалей') }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (tab === 'stats') fetchStats()
    if (tab === 'applications') fetchApps()
    if (tab === 'users') fetchUsers()
    if (tab === 'festivals') fetchFestivals()
  }, [tab])

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/admin/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error()
      setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a))
      toast.success(`Статус обновлён → ${STATUS_MAP[status]?.label}`)
    } catch { toast.error('Ошибка обновления') }
  }

  const deleteUser = async (id: string) => {
    if (!confirm('Удалить пользователя?')) return
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error()
      setUsers(prev => prev.filter(u => u.id !== id))
      toast.success('Пользователь удалён')
    } catch { toast.error('Ошибка удаления') }
  }

  const updateRole = async (id: string, role: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role }),
      })
      if (!res.ok) throw new Error()
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u))
      toast.success(`Роль изменена → ${role}`)
    } catch { toast.error('Ошибка изменения роли') }
  }

  const sendNotif = async () => {
    if (!notifText.trim()) return
    setSending(true)
    try {
      const res = await fetch('/api/admin/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: notifTitle || 'Системное уведомление', message: notifText }),
      })
      const data = await res.json()
      toast.success(`Уведомление отправлено ${data.sent} пользователям`)
      setNotifTitle('')
      setNotifText('')
    } catch { toast.error('Ошибка отправки') }
    setSending(false)
  }

  const TABS = [
    { id: 'stats', label: 'Статистика', icon: BarChart2 },
    { id: 'applications', label: 'Заявки', icon: Film },
    { id: 'users', label: 'Пользователи', icon: Users },
    { id: 'festivals', label: 'Фестивали', icon: Calendar },
    { id: 'notifications', label: 'Уведомления', icon: Bell },
    { id: 'sponsors', label: 'Спонсоры', icon: Star },
    { id: 'tickets', label: 'Билеты', icon: Ticket },
    { id: 'storage', label: 'Хранилище', icon: HardDrive },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="flex items-center gap-3 mb-8 animate-fadeInUp">
        <div className="w-10 h-10 rounded-xl bg-dark flex items-center justify-center">
          <Settings size={18} className="text-white"/>
        </div>
        <div>
          <h1 className="section-title">Панель администратора</h1>
          <p className="text-xs text-[var(--muted)]">Только для администраторов</p>
        </div>
        {loading && <RefreshCw size={16} className="ml-auto animate-spin text-[var(--muted)]"/>}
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
            {[
              { label: 'Пользователей', value: stats?.users ?? '—', icon: Users, color: 'text-blue-600 bg-blue-100' },
              { label: 'Фестивалей', value: stats?.festivals ?? '—', icon: Calendar, color: 'text-emerald-600 bg-emerald-100' },
              { label: 'Заявок', value: stats?.applications ?? '—', icon: Film, color: 'text-amber-600 bg-amber-100' },
              { label: 'Билетов', value: stats?.tickets ?? '—', icon: BarChart2, color: 'text-violet-600 bg-violet-100' },
            ].map((s, i) => {
              const Icon = s.icon
              return (
                <div key={s.label} className={`card p-5 animate-fadeInUp stagger-${i+1}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                    <Icon size={18}/>
                  </div>
                  <div className="font-display text-2xl font-bold">{s.value}</div>
                  <div className="text-xs text-[var(--muted)]">{s.label}</div>
                </div>
              )
            })}
          </div>
          <AnalyticsPanel analytics={stats?.analytics} />
          <div className="card p-5">
            <h3 className="font-display font-bold mb-4">Последние заявки</h3>
            {stats?.recentApplications?.length === 0 && (
              <p className="text-sm text-[var(--muted)]">Заявок пока нет</p>
            )}
            {stats?.recentApplications?.map((a: any) => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div>
                  <p className="text-sm font-medium">{a.user?.name || a.name}</p>
                  <p className="text-xs text-[var(--muted)]">{a.festival?.name}</p>
                </div>
                <span className={STATUS_MAP[a.status]?.cls}>{STATUS_MAP[a.status]?.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applications */}
      {tab === 'applications' && (
        <div className="animate-fadeIn">
          {apps.length === 0 && !loading && <p className="text-[var(--muted)] text-sm">Заявок пока нет</p>}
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
                      <p className="font-medium">{a.user?.name || a.name}</p>
                      <p className="text-xs text-[var(--muted)]">{a.user?.email || a.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{a.festival?.name}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{a.filmTitle || '—'}</td>
                    <td className="py-3 pr-4"><span className={STATUS_MAP[a.status]?.cls}>{STATUS_MAP[a.status]?.label}</span></td>
                    <td className="py-3 pr-4 text-xs text-[var(--muted)]">{new Date(a.createdAt).toLocaleDateString('ru')}</td>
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
          <div className="flex items-center gap-4 mb-4 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1"><Building2 size={12} className="text-brand-500" /> — назначить организатором</span>
            <span className="flex items-center gap-1"><UserCheck size={12} /> — снять роль организатора</span>
            <span className="flex items-center gap-1"><Trash2 size={12} className="text-red-400" /> — удалить</span>
          </div>
          {users.length === 0 && !loading && <p className="text-[var(--muted)] text-sm">Пользователей нет</p>}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="pb-3 pr-4">Пользователь</th>
                  <th className="pb-3 pr-4">Роль</th>
                  <th className="pb-3 pr-4">Город</th>
                  <th className="pb-3 pr-4">Заявок</th>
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
                      <span className={`badge text-xs ${
                        u.role === 'ADMIN' ? 'bg-dark text-white' :
                        u.role === 'ORGANIZER' ? 'bg-brand-600 text-white' :
                        u.role === 'PRESS' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{u.role}</span>
                    </td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{u.city || '—'}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{u._count?.applications ?? 0}</td>
                    <td className="py-3 pr-4 text-xs text-[var(--muted)]">{new Date(u.createdAt).toLocaleDateString('ru')}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        {u.role !== 'ADMIN' && u.role !== 'ORGANIZER' && (
                          <button
                            onClick={() => updateRole(u.id, 'ORGANIZER')}
                            className="p-1.5 rounded-lg text-brand-500 hover:bg-brand-50 transition-colors"
                            title="Назначить организатором"
                          >
                            <Building2 size={14}/>
                          </button>
                        )}
                        {u.role === 'ORGANIZER' && (
                          <button
                            onClick={() => updateRole(u.id, 'USER')}
                            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-orange-500 hover:bg-orange-50 transition-colors"
                            title="Снять роль организатора"
                          >
                            <UserCheck size={14}/>
                          </button>
                        )}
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
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-[var(--muted)]">{festivals.length} фестивалей в системе</p>
            <a href="/organizer/create" className="btn-primary text-sm flex items-center gap-1.5">
              <span>＋</span> Создать фестиваль
            </a>
          </div>
          {festivals.length === 0 && !loading && <p className="text-[var(--muted)] text-sm">Фестивалей нет</p>}
          {festivals.map((f: any, i: number) => (
            <div key={f.id} className={`card p-4 mb-3 flex items-center justify-between animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
              <div>
                <p className="font-medium">{f.name}</p>
                <p className="text-xs text-[var(--muted)]">{f.city} · {f._count?.applications ?? 0} заявок</p>
              </div>
              <div className="flex items-center gap-4 text-xs shrink-0">
                <a href={`/organizer/festivals/${f.id}`} className="text-brand-600 underline">Редактировать</a>
                <a href={`/festivals/${f.slug}`} className="text-brand-600 underline">Открыть</a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="animate-fadeIn max-w-lg">
          <h3 className="font-display font-bold mb-4">Отправить уведомление всем</h3>
          <input
            value={notifTitle}
            onChange={e => setNotifTitle(e.target.value)}
            placeholder="Заголовок уведомления..."
            className="input-base mb-3"
          />
          <textarea
            value={notifText}
            onChange={e => setNotifText(e.target.value)}
            placeholder="Текст уведомления..."
            rows={4}
            className="input-base resize-none mb-3"
          />
          <button onClick={sendNotif} disabled={!notifText.trim() || sending} className="btn-primary">
            <Bell size={14}/> {sending ? 'Отправка...' : 'Отправить всем пользователям'}
          </button>
          <p className="text-xs text-[var(--muted)] mt-2">
            Уведомление получат все {users.length || '...'} зарегистрированных пользователей
          </p>
        </div>
      )}

      {/* Sponsors */}
      {tab === 'sponsors' && (
        <SponsorApplicationsTab />
      )}

      {/* Tickets */}
      {tab === 'tickets' && (
        <TicketsTab />
      )}

      {/* Storage */}
      {tab === 'storage' && (
        <StorageTab />
      )}

    </div>
  )
}
