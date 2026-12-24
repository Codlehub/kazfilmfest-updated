'use client'
import { useState } from 'react'
import { signOut } from 'next-auth/react'
import {
  UserCog, Bell, Shield, Palette,
  Eye, EyeOff, CheckCircle2, AlertTriangle, Loader2
} from 'lucide-react'
import { useLang } from '@/lib/i18n'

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
      className={`relative rounded-full transition-colors duration-200 flex-shrink-0 ${
        value ? 'bg-[var(--text)]' : 'bg-gray-300 dark:bg-gray-600'
      }`}
      style={{ width: 40, height: 22 }}
    >
      <span
        className="absolute top-0.5 rounded-full bg-white dark:bg-gray-200 transition-all duration-200"
        style={{ width: 18, height: 18, left: value ? 20 : 2 }}
      />
    </button>
  )
}

function Toast({ msg, type }: { msg: string; type: 'success' | 'error' }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-fadeInUp ${
      type === 'success'
        ? 'bg-green-50 text-green-700 border border-green-200'
        : 'bg-red-50 text-red-700 border border-red-200'
    }`}>
      {type === 'success' ? <CheckCircle2 size={15}/> : <AlertTriangle size={15}/>}
      {msg}
    </div>
  )
}

export function SettingsClient({ user }: Props) {
  const { t } = useLang()
  const [tab, setTab] = useState<Tab>('account')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [loading, setLoading] = useState(false)

  // Account state
  const [newEmail, setNewEmail] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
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
    if (!newEmail.includes('@')) return showToast(t('settingsEmailInvalid'), 'error')
    try {
      await apiCall('/api/settings/email', { email: newEmail, currentPassword: emailPassword })
      showToast(t('settingsEmailUpdated'))
      setNewEmail('')
      setEmailPassword('')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) return showToast(t('settingsPasswordMismatch'), 'error')
    if (newPassword.length < 8) return showToast(t('settingsPasswordShort'), 'error')
    try {
      await apiCall('/api/settings/password', { currentPassword: curPassword, newPassword })
      showToast(t('settingsPasswordChanged'))
      setCurPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user?.email) return showToast(t('settingsEmailMismatch'), 'error')
    try {
      const res = await fetch('/api/settings/delete-account', { method: 'DELETE' })
      if (!res.ok) throw new Error()
      await signOut({ callbackUrl: '/' })
    } catch {
      showToast(t('settingsDeleteError'), 'error')
    }
  }

  const handleSaveNotifs = async () => {
    try {
      await apiCall('/api/settings/notifications', notifs)
      showToast(t('settingsNotifsaved'))
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleSavePrivacy = async () => {
    try {
      await apiCall('/api/settings/privacy', privacy)
      showToast(t('settingsPrivacySaved'))
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const handleSaveTheme = async (th: 'light' | 'dark' | 'system') => {
    setTheme(th)
    const root = document.documentElement
    if (th === 'dark') root.classList.add('dark')
    else if (th === 'light') root.classList.remove('dark')
    else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      prefersDark ? root.classList.add('dark') : root.classList.remove('dark')
    }
    localStorage.setItem('theme', th)
    try {
      await apiCall('/api/settings/theme', { theme: th })
      showToast(t('settingsThemeSaved'))
    } catch (e: any) {
      showToast(e.message, 'error')
    }
  }

  const tabs: { id: Tab; label: string; Icon: any }[] = [
    { id: 'account',       label: t('settingsAccount'),       Icon: UserCog },
    { id: 'notifications', label: t('settingsNotifications'), Icon: Bell },
    { id: 'privacy',       label: t('settingsPrivacy'),       Icon: Shield },
    { id: 'appearance',    label: t('settingsAppearance'),    Icon: Palette },
  ]

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">{t('settingsTitle')}</h1>

        <div className="flex gap-6 flex-col lg:flex-row">
          {/* Sidebar */}
          <div className="lg:w-52 flex-shrink-0">
            <nav className="bg-white border border-[var(--border)] rounded-2xl p-2 flex flex-row lg:flex-col gap-1">
              {tabs.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left ${
                    tab === id ? 'bg-[var(--text)] text-[var(--bg)]' : 'text-[var(--muted)] hover:bg-[var(--surface)]'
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
                  <h2 className="text-base font-semibold mb-4">{t('settingsEmail')}</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsCurrentEmail')}</label>
                      <input
                        className="input w-full bg-[var(--surface)] cursor-not-allowed"
                        value={user?.email ?? ''}
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsNewEmail')}</label>
                      <input
                        className="input w-full"
                        type="email"
                        placeholder="new@email.com"
                        value={newEmail}
                        onChange={e => setNewEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsCurrentPassword')}</label>
                      <input
                        className="input w-full"
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        value={emailPassword}
                        onChange={e => setEmailPassword(e.target.value)}
                      />
                    </div>
                    <button onClick={handleEmailChange} disabled={loading || !newEmail || !emailPassword} className="btn-primary text-sm">
                      {loading ? <Loader2 size={14} className="animate-spin"/> : t('settingsSaveEmail')}
                    </button>
                  </div>
                </section>

                <hr className="border-[var(--border)]"/>

                {/* Password */}
                <section>
                  <h2 className="text-base font-semibold mb-4">{t('settingsPassword')}</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsCurrentPassword')}</label>
                      <div className="relative">
                        <input
                          className="input w-full pr-10"
                          type={showCur ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={curPassword}
                          onChange={e => setCurPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowCur(!showCur)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--secondary)] hover:text-[var(--text)]">
                          {showCur ? <EyeOff size={15}/> : <Eye size={15}/>}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsNewPassword')}</label>
                      <div className="relative">
                        <input
                          className="input w-full pr-10"
                          type={showNew ? 'text' : 'password'}
                          placeholder={t('settingsNewPasswordHint')}
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowNew(!showNew)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--secondary)] hover:text-[var(--text)]">
                          {showNew ? <EyeOff size={15}/> : <Eye size={15}/>}
                        </button>
                      </div>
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
                      <label className="text-xs text-[var(--secondary)] mb-1 block">{t('settingsConfirmPassword')}</label>
                      <input
                        className={`input w-full ${confirmPassword && confirmPassword !== newPassword ? 'border-red-300' : ''}`}
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                      />
                      {confirmPassword && confirmPassword !== newPassword && (
                        <p className="text-xs text-red-500 mt-1">{t('settingsPasswordMismatch')}</p>
                      )}
                    </div>
                    <button
                      onClick={handlePasswordChange}
                      disabled={loading || !curPassword || !newPassword || newPassword !== confirmPassword}
                      className="btn-primary text-sm"
                    >
                      {loading ? <Loader2 size={14} className="animate-spin"/> : t('settingsChangePassword')}
                    </button>
                  </div>
                </section>

                <hr className="border-[var(--border)]"/>

                {/* Delete */}
                <section>
                  <h2 className="text-base font-semibold mb-1 text-red-600">{t('settingsDeleteAccount')}</h2>
                  <p className="text-sm text-[var(--secondary)] mb-4">{t('settingsDeleteWarning')}</p>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    {t('settingsDeleteBtn')}
                  </button>
                </section>
              </div>
            )}

            {/* ──── NOTIFICATIONS ──── */}
            {tab === 'notifications' && (
              <div>
                <h2 className="text-base font-semibold mb-5">{t('settingsNotifTypes')}</h2>
                <div className="space-y-1">
                  {[
                    { key: 'deadlines',    label: t('settingsNotifDeadlines'),    sub: t('settingsNotifDeadlinesSub') },
                    { key: 'newFestivals', label: t('settingsNotifFestivals'),    sub: t('settingsNotifFestivalsSub') },
                    { key: 'messages',     label: t('settingsNotifMessages'),     sub: t('settingsNotifMessagesSub') },
                    { key: 'applications', label: t('settingsNotifApplications'), sub: t('settingsNotifApplicationsSub') },
                    { key: 'digest',       label: t('settingsNotifDigest'),       sub: t('settingsNotifDigestSub') },
                  ].map(({ key, label, sub }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 border-b border-[var(--border)] last:border-0">
                      <div>
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-[var(--secondary)] mt-0.5">{sub}</div>
                      </div>
                      <Toggle
                        value={notifs[key as keyof typeof notifs] as boolean}
                        onChange={v => setNotifs(prev => ({ ...prev, [key]: v }))}
                      />
                    </div>
                  ))}
                </div>
                <button onClick={handleSaveNotifs} disabled={loading} className="btn-primary text-sm mt-5">
                  {loading ? <Loader2 size={14} className="animate-spin"/> : t('settingsSave')}
                </button>
              </div>
            )}

            {/* ──── PRIVACY ──── */}
            {tab === 'privacy' && (
              <div>
                <h2 className="text-base font-semibold mb-5">{t('settingsVisibility')}</h2>
                <div className="space-y-1 mb-6">
                  {[
                    { key: 'showInCreators', label: t('settingsShowInCreators'), sub: t('settingsShowInCreatorsSub') },
                    { key: 'showPortfolio',  label: t('settingsShowPortfolio'),  sub: t('settingsShowPortfolioSub') },
                  ].map(({ key, label, sub }) => (
                    <div key={key} className="flex items-center justify-between py-3.5 border-b border-[var(--border)]">
                      <div>
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-[var(--secondary)] mt-0.5">{sub}</div>
                      </div>
                      <Toggle
                        value={privacy[key as keyof typeof privacy] as boolean}
                        onChange={v => setPrivacy(prev => ({ ...prev, [key]: v }))}
                      />
                    </div>
                  ))}

                </div>

                <h2 className="text-base font-semibold mb-3">{t('settingsWhoCanMessage')}</h2>
                <div className="space-y-2 mb-5">
                  {[
                    { val: 'EVERYONE', label: t('settingsMessageEveryone') },
                    { val: 'VERIFIED', label: t('settingsMessageVerified') },
                    { val: 'NOBODY',   label: t('settingsMessageNobody') },
                  ].map(({ val, label }) => (
                    <label key={val} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                        privacy.whoCanMessage === val ? 'border-[var(--text)]' : 'border-gray-300 group-hover:border-gray-400'
                      }`}>
                        {privacy.whoCanMessage === val && <div className="w-2 h-2 rounded-full bg-[var(--text)]"/>}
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
                  {loading ? <Loader2 size={14} className="animate-spin"/> : t('settingsSave')}
                </button>
              </div>
            )}

            {/* ──── APPEARANCE ──── */}
            {tab === 'appearance' && (
              <div>
                <h2 className="text-base font-semibold mb-5">{t('settingsTheme')}</h2>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    { val: 'light',  label: t('settingsThemeLight'),  icon: '☀️', desc: t('settingsThemeLightDesc') },
                    { val: 'dark',   label: t('settingsThemeDark'),   icon: '🌙', desc: t('settingsThemeDarkDesc') },
                    { val: 'system', label: t('settingsThemeSystem'), icon: '💻', desc: t('settingsThemeSystemDesc') },
                  ] as const).map(({ val, label, icon, desc }) => (
                    <button
                      key={val}
                      onClick={() => handleSaveTheme(val)}
                      className={`border-2 rounded-2xl p-4 text-center transition-all ${
                        theme === val ? 'border-[var(--text)] bg-[var(--surface)]' : 'border-[var(--border)] hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl block mb-2">{icon}</span>
                      <div className="text-sm font-medium">{label}</div>
                      <div className="text-xs text-[var(--secondary)] mt-0.5">{desc}</div>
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
            <h3 className="text-lg font-bold mb-2 text-red-600">{t('settingsDeleteConfirmTitle')}</h3>
            <p className="text-sm text-[var(--secondary)] mb-4">
              {t('settingsDeleteConfirmDesc')} <strong>{user?.email}</strong>
            </p>
            <input
              className="input w-full mb-4"
              placeholder={user?.email ?? ''}
              value={deleteConfirm}
              onChange={e => setDeleteConfirm(e.target.value)}
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                className="flex-1 py-2 text-sm border border-[var(--border)] rounded-xl hover:bg-[var(--surface)] transition-colors"
              >
                {t('settingsDeleteCancel')}
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== user?.email}
                className="flex-1 py-2 text-sm bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('settingsDeleteForever')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type}/>}
    </div>
  )
}
