'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  UserCog, Bell, Shield, Palette,
  Eye, EyeOff, CheckCircle2, AlertTriangle, Loader2
} from 'lucide-react'

type Tab = 'account' | 'notifications' | 'privacy' | 'appearance'

interface Props {
  user: {
    id: string
    email: string
    name: string | null
    notifDeadlines: boolean
    notifNewFestivals: boolean
    notifMessages: boolean
    notifApplications: boolean
    notifDigest: boolean
    privacyShowInCreators: boolean
    privacyShowPortfolio: boolean
    privacyWhoCanMessage: 'EVERYONE' | 'VERIFIED' | 'NOBODY'
    theme: 'light' | 'dark' | 'system'
  } | null
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 flex-shrink-0 ${
        value ? 'bg-dark' : 'bg-gray-200'
      }`}
      style={{ width: 40, height: 22 }}
    >
      <span
        className="absolute top-0.5 rounded-full bg-white transition-all duration-200"
        style={{ width: 18, height: 18, left: value ? 20 : 2 }}
      />
    </button>
  )
}

function Toast({ msg, type }: { msg: string; type: 'success' | 'error' }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-fadeInUp ${
      type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
    }`}>
      {type === 'success' ? <CheckCircle2 size={15}/> : <AlertTriangle size={15}/>}
      {msg}
    </div>
  )
}

export function SettingsClient({ user }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('account')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [loading, setLoading] = useState(false)

  // Account state
  const [newEmail, setNewEmail] = useState('')
  const [curPassword, setCurPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  // Notifications state
  const [notifs, setNotifs] = useState({
    deadlines: user?.notifDeadlines ?? true,
    newFestivals: user?.notifNewFestivals ?? true,
    messages: user?.notifMessages ?? false,
    applications: user?.notifApplications ?? true,
    digest: user?.notifDigest ?? false,
  })

  // Privacy state
  const [privacy, setPrivacy] = useState({
    showInCreators: user?.privacyShowInCreators ?? true,
    showPortfolio: user?.privacyShowPortfolio ?? true,
    whoCanMessage: user?.privacyWhoCanMessage ?? 'EVERYONE',
  })

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(user?.theme ?? 'system')

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const apiCall = async (url: string, body: object) => {
    setLoading(true)
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка')
      return data
    } finally {
      setLoading(false)
    }
  }

  const handleEmailChange = async () => {
    if (!newEmail.includes('@')) return showToast('Введите корректный email', 'error')
    try {
      await apiCall('/api/settings/email', { email: newEmail })
      showToast('Email обновлён — проверьте почту для подтверждения')
      setNewEmail('')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) return showToast('Пароли не совпадают', 'error')
    if (newPassword.length < 8) return showToast('Минимум 8 символов', 'error')
    try {
      await apiCall('/api/settings/password', { currentPassword: curPassword, newPassword })
      showToast('Пароль изменён')
      setCurPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user?.email) return showToast('Email не совпадает', 'error')
    try {
      await fetch('/api/settings/delete-account', { method: 'DELETE' })
      await signOut({ callbackUrl: '/' })
    } catch {
      showToast('Ошибка при удалении', 'error')
    }
  }

  const handleSaveNotifs = async () => {
    try {
      await apiCall('/api/settings/notifications', notifs)
      showToast('Настройки уведомлений сохранены')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleSavePrivacy = async () => {
    try {
      await apiCall('/api/settings/privacy', privacy)
      showToast('Настройки приватности сохранены')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleSaveTheme = async (t: 'light' | 'dark' | 'system') => {
    setTheme(t)
    // Применяем тему к <html>
    const root = document.documentElement
    if (t === 'dark') root.classList.add('dark')
    else if (t === 'light') root.classList.remove('dark')
    else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      prefersDark ? root.classList.add('dark') : root.classList.remove('dark')
    }
    localStorage.setItem('theme', t)
    try {
      await apiCall('/api/settings/theme', { theme: t })
      showToast('Тема сохранена')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const tabs: { id: Tab; label: string; Icon: any }[] = [
    { id: 'account', label: 'Аккаунт', Icon: UserCog },
    { id: 'notifications', label: 'Уведомления', Icon: Bell },
    { id: 'privacy', label: 'Приватность', Icon: Shield },
    { id: 'appearance', label: 'Внешний вид', Icon: Palette },
  ]

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">Настройки</h1>

        <div className="flex gap-6 flex-col lg:flex-row">
          {/* Sidebar */}
          <div className="lg:w-52 flex-shrink-0">
            <nav className="bg-white border border-[var(--border)] rounded-2xl p-2 flex flex-row lg:flex-col gap-1">
              {tabs.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left ${
                    tab === id
                      ? 'bg-dark text-white'
                      : 'text-secondary hover:bg-[var(--surface)]'
                  }`}
                >
                  <Icon size={16}/>
                  <span className="hidden sm:block">{label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 bg-white border border-[var(--border)] rounded-2xl p-6">

            {/* ──── ACCOUNT ──── */}
            {tab === 'account' && (
              <div className="space-y-8">
                {/* Email */}
                <section>
                  <h2 className="text-base font-semibold mb-4">Изменить email</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-secondary mb-1 block">Текущий email</label>
                      <input
                        className="input w-full bg-[var(--surface)] cursor-not-allowed"
                        value={user?.email ?? ''}
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="text-xs text-secondary mb-1 block">Новый email</label>
                      <input
                        className="input w-full"
                        type="email"
                        placeholder="новый@email.com"
                        value={newEmail}
                        onChange={e => setNewEmail(e.target.value)}
                      />
                    </div>
                    <button onClick={handleEmailChange} disabled={loading || !newEmail} className="btn-primary text-sm">
                      {loading ? <Loader2 size={14} className="animate-spin"/> : 'Сохранить email'}
                    </button>
                  </div>
                </section>

                <hr className="border-[var(--border)]"/>

                {/* Password */}
                <section>
                  <h2 className="text-base font-semibold mb-4">Изменить пароль</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-secondary mb-1 block">Текущий пароль</label>
                      <div className="relative">
                        <input
                          className="input w-full pr-10"
                          type={showCur ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={curPassword}
                          onChange={e => setCurPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowCur(!showCur)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-dark">
                          {showCur ? <EyeOff size={15}/> : <Eye size={15}/>}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-secondary mb-1 block">Новый пароль</label>
                      <div className="relative">
                        <input
                          className="input w-full pr-10"
                          type={showNew ? 'text' : 'password'}
                          placeholder="Минимум 8 символов"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowNew(!showNew)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-dark">
                          {showNew ? <EyeOff size={15}/> : <Eye size={15}/>}
                        </button>
                      </div>
                      {/* Strength bar */}
                      {newPassword && (
                        <div className="mt-1.5 flex gap-1">
                          {[1,2,3,4].map(i => (
                            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                              newPassword.length >= i * 3
                                ? newPassword.length >= 12 ? 'bg-green-500' : newPassword.length >= 8 ? 'bg-yellow-400' : 'bg-red-400'
                                : 'bg-gray-200'
                            }`}/>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs text-secondary mb-1 block">Повторите пароль</label>
                      <input
                        className={`input w-full ${confirmPassword && confirmPassword !== newPassword ? 'border-red-300' : ''}`}
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                      />
                      {confirmPassword && confirmPassword !== newPassword && (
                        <p className="text-xs text-red-500 mt-1">Пароли не совпадают</p>
                      )}
                    </div>
                    <button
                      onClick={handlePasswordChange}
                      disabled={loading || !curPassword || !newPassword || newPassword !== confirmPassword}
                      className="btn-primary text-sm"
                    >
                      {loading ? <Loader2 size={14} className="animate-spin"/> : 'Изменить пароль'}
                    </button>
                  </div>
                </section>

                <hr className="border-[var(--border)]"/>

                {/* Delete */}
                <section>
                  <h2 className="text-base font-semibold mb-1 text-red-600">Удалить аккаунт</h2>
                  <p className="text-sm text-secondary mb-4">
                    Это действие необратимо. Все ваши данные, заявки и билеты будут удалены навсегда.
                  </p>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    Удалить аккаунт
                  </button>
                </section>
              </div>
            )}

            {/* ──── NOTIFICATIONS ──── */}
            {tab === 'notifications' && (
              <div>
                <h2 className="text-base font-semibold mb-5">Типы уведомлений</h2>
                <div className="space-y-1">
                  {[
                    { key: 'deadlines', label: 'Дедлайны фестивалей', sub: 'За 3 и 7 дней до закрытия приёма заявок' },
                    { key: 'newFestivals', label: 'Новые фестивали', sub: 'Когда добавляются новые события' },
                    { key: 'messages', label: 'Сообщения', sub: 'Входящие сообщения от пользователей' },
                    { key: 'applications', label: 'Статус заявок', sub: 'Изменения статуса ваших заявок' },
                    { key: 'digest', label: 'Еженедельный дайджест', sub: 'Сводка событий на неделю' },
                  ].map(({ key, label, sub }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 border-b border-[var(--border)] last:border-0">
                      <div>
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-secondary mt-0.5">{sub}</div>
                      </div>
                      <Toggle
                        value={notifs[key as keyof typeof notifs] as boolean}
                        onChange={v => setNotifs(prev => ({ ...prev, [key]: v }))}
                      />
                    </div>
                  ))}
                </div>
                <button onClick={handleSaveNotifs} disabled={loading} className="btn-primary text-sm mt-5">
                  {loading ? <Loader2 size={14} className="animate-spin"/> : 'Сохранить'}
                </button>
              </div>
            )}

            {/* ──── PRIVACY ──── */}
            {tab === 'privacy' && (
              <div>
                <h2 className="text-base font-semibold mb-5">Видимость профиля</h2>
                <div className="space-y-1 mb-6">
                  {[
                    { key: 'showInCreators', label: 'Показывать в списке авторов', sub: 'Другие пользователи смогут найти вас через поиск авторов' },
                    { key: 'showPortfolio', label: 'Публичное портфолио', sub: 'Ваши фильмы и работы видны всем посетителям' },
                  ].map(({ key, label, sub }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 border-b border-[var(--border)]">
                      <div>
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-secondary mt-0.5">{sub}</div>
                      </div>
                      <Toggle
                        value={privacy[key as keyof typeof privacy] as boolean}
                        onChange={v => setPrivacy(prev => ({ ...prev, [key]: v }))}
                      />
                    </div>
                  ))}
                </div>

                <h2 className="text-base font-semibold mb-3">Кто может писать сообщения</h2>
                <div className="space-y-2 mb-5">
                  {[
                    { val: 'EVERYONE', label: 'Все пользователи' },
                    { val: 'VERIFIED', label: 'Только верифицированные авторы' },
                    { val: 'NOBODY', label: 'Никто (отключить сообщения)' },
                  ].map(({ val, label }) => (
                    <label key={val} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                        privacy.whoCanMessage === val ? 'border-dark' : 'border-gray-300 group-hover:border-gray-400'
                      }`}>
                        {privacy.whoCanMessage === val && (
                          <div className="w-2 h-2 rounded-full bg-dark"/>
                        )}
                      </div>
                      <input
                        type="radio"
                        className="sr-only"
                        checked={privacy.whoCanMessage === val}
                        onChange={() => setPrivacy(prev => ({ ...prev, whoCanMessage: val as any }))}
                      />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
                <button onClick={handleSavePrivacy} disabled={loading} className="btn-primary text-sm">
                  {loading ? <Loader2 size={14} className="animate-spin"/> : 'Сохранить'}
                </button>
              </div>
            )}

            {/* ──── APPEARANCE ──── */}
            {tab === 'appearance' && (
              <div>
                <h2 className="text-base font-semibold mb-5">Тема оформления</h2>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    { val: 'light', label: 'Светлая', icon: '☀️', desc: 'Белый фон' },
                    { val: 'dark', label: 'Тёмная', icon: '🌙', desc: 'Тёмный фон' },
                    { val: 'system', label: 'Системная', icon: '💻', desc: 'Как в ОС' },
                  ] as const).map(({ val, label, icon, desc }) => (
                    <button
                      key={val}
                      onClick={() => handleSaveTheme(val)}
                      className={`border-2 rounded-2xl p-4 text-center transition-all ${
                        theme === val
                          ? 'border-dark bg-[var(--surface)]'
                          : 'border-[var(--border)] hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl block mb-2">{icon}</span>
                      <div className="text-sm font-medium">{label}</div>
                      <div className="text-xs text-secondary mt-0.5">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold mb-2 text-red-600">Удалить аккаунт?</h3>
            <p className="text-sm text-secondary mb-4">
              Введите ваш email <strong>{user?.email}</strong> для подтверждения удаления.
            </p>
            <input
              className="input w-full mb-4"
              placeholder={user?.email}
              value={deleteConfirm}
              onChange={e => setDeleteConfirm(e.target.value)}
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                className="flex-1 py-2 text-sm border border-[var(--border)] rounded-xl hover:bg-[var(--surface)] transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== user?.email}
                className="flex-1 py-2 text-sm bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Удалить навсегда
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type}/>}
    </div>
  )
}
