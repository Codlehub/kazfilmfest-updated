'use client'
// src/components/ui/LangSwitcher.tsx
import { useLang, Lang } from '@/lib/i18n'

const LANGS: { code: Lang; label: string }[] = [
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
  { code: 'kz', label: 'ҚАЗ' },
]

export function LangSwitcher() {
  const { lang, setLang } = useLang()
  return (
    <div className="flex items-center gap-0.5 bg-surface border border-[var(--border)] rounded-lg p-0.5">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
            lang === code
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-[var(--muted)] hover:text-[var(--foreground)]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
