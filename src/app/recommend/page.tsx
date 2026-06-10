'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Sparkles, MapPin, Film, User, ArrowRight, Loader2, CheckCircle, Calendar } from 'lucide-react'
import { useLang } from '@/lib/i18n'

// ─── Переводы ────────────────────────────────────────────────────────────────
const T = {
  ru: {
    badge: 'AI-подбор',
    title: 'Найдём подходящий фестиваль',
    desc: 'Расскажите о своём проекте — AI подберёт топ‑3 фестиваля из нашей базы',
    genreLabel: 'Жанр фильма',
    formatLabel: 'Формат участия',
    cityLabel: 'Ваш город',
    cityPlaceholder: 'Алматы, Астана, Шымкент...',
    expLabel: 'Опыт участия в фестивалях',
    submit: 'Подобрать фестивали',
    loading: 'AI анализирует фестивали...',
    found: (n: number) => `AI подобрал ${n} фестиваля для вас`,
    whyTitle: 'Почему подходит',
    tipTitle: 'Совет',
    details: 'Подробнее',
    applyBtn: 'Подать заявку',
    tryAgain: 'Попробовать снова',
    empty: 'Ничего не найдено',
    emptyHint: 'Попробуйте изменить параметры',
    genres: ['Авторское','Историчсекий','Игровое','Драма','Документальный','Короткий метр','Анимация','Экология','Молодёжный','Экспериментальный','Комедия'],
    formats: ['Офлайн','Онлайн','Оба варианта'],
    experience: ['Дебют','1–3 фестиваля','3+ фестивалей','Профессионал'],
    months: ['','Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],
    required: 'Выберите жанр',
  },
  en: {
    badge: 'AI Match',
    title: 'Find the right festival',
    desc: 'Tell us about your project — AI will pick top‑3 festivals from our database',
    genreLabel: 'Film genre',
    formatLabel: 'Participation format',
    cityLabel: 'Your city',
    cityPlaceholder: 'Almaty, Astana, Shymkent...',
    expLabel: 'Festival experience',
    submit: 'Find festivals',
    loading: 'AI is analysing festivals...',
    found: (n: number) => `AI matched ${n} festivals for you`,
    whyTitle: 'Why it fits',
    tipTitle: 'Tip',
    details: 'Details',
    applyBtn: 'Submit entry',
    tryAgain: 'Try again',
    empty: 'Nothing found',
    emptyHint: 'Try adjusting the filters',
    genres: ['Authors','Historical','Fiction','Drama','Documentary','Short film','Animation','Ecology','Youth','Experimental','Comedy'],
    formats: ['Offline','Online','Both'],
    experience: ['Debut','1–3 festivals','3+ festivals','Professional'],
    months: ['','January','February','March','April','May','June','July','August','September','October','November','December'],
    required: 'Select a genre',
  },
  kz: {
    badge: 'AI таңдау',
    title: 'Сізге сәйкес фестивальды табамыз',
    desc: 'Жобаңыз туралы айтыңыз — AI біздің базадан топ‑3 фестивальды таңдайды',
    genreLabel: 'Фильм жанры',
    formatLabel: 'Қатысу форматы',
    cityLabel: 'Қалаңыз',
    cityPlaceholder: 'Алматы, Астана, Шымкент...',
    expLabel: 'Фестиваль тәжірибесі',
    submit: 'Фестивальдарды табу',
    loading: 'AI фестивальдарды талдауда...',
    found: (n: number) => `AI сізге ${n} фестиваль таңдады`,
    whyTitle: 'Неліктен сәйкес',
    tipTitle: 'Кеңес',
    details: 'Толығырақ',
    applyBtn: 'Өтінім беру',
    tryAgain: 'Қайта көру',
    empty: 'Ештеңе табылмады',
    emptyHint: 'Параметрлерді өзгертіп көріңіз',
    genres: ['Авторлық','Тарихи','Көркем фильм','Драма','Деректі','Қысқа метр','Анимация','Экология','Жастар','Эксперименттік','Комедия'],
    formats: ['Офлайн','Онлайн','Екі нұсқа да'],
    experience: ['Дебют','1–3 фестиваль','3+ фестиваль','Кәсіпқой'],
    months: ['','Қаңтар','Ақпан','Наурыз','Сәуір','Мамыр','Маусым','Шілде','Тамыз','Қыркүйек','Қазан','Қараша','Желтоқсан'],
    required: 'Жанрды таңдаңыз',
  },
}

type Festival = {
  id: string; slug: string; name: string
  city: string; month: number; genre: string[]
  type: string; isOnline: boolean; deadline: string | null; website: string | null
}
type Recommendation = { festival: Festival; reason: string; tip: string }

// ─── Chip button ──────────────────────────────────────────────────────────────
function Chip({ label, active, color, onClick }: { label: string; active: boolean; color: string; onClick: () => void }) {
  const activeMap: Record<string, string> = {
    amber:   'bg-[var(--brand)] text-white',
    blue:    'bg-blue-500 text-white',
    emerald: 'bg-emerald-500 text-white',
  }
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
        active
          ? `${activeMap[color]} border-transparent shadow-sm`
          : 'bg-[var(--surface)] text-[var(--secondary)] border-[var(--border)] hover:border-[var(--brand)]'
      }`}
    >
      {label}
    </button>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function RecommendPage() {
  const { lang } = useLang()
  const tr = T[lang] ?? T.ru

  const [genre, setGenre]       = useState('')
  const [format, setFormat]     = useState('')
  const [city, setCity]         = useState('')
  const [experience, setExp]    = useState('')
  const [loading, setLoading]   = useState(false)
  const [results, setResults]   = useState<Recommendation[]>([])
  const [done, setDone]         = useState(false)
  const [error, setError]       = useState('')

  const handleSubmit = async () => {
    if (!genre) { setError(tr.required); return }
    setError('')
    setLoading(true)
    setDone(false)
    setResults([])
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genre, format, city, experience, lang }),
      })
      const data = await res.json()
      setResults(data.recommendations ?? [])
      setDone(true)
    } catch {
      setDone(true)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setGenre(''); setFormat(''); setCity(''); setExp(''); setResults([]); setDone(false); setError('') }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 animate-fadeInUp">

      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
          style={{ background: 'var(--brand-light)', color: 'var(--brand)' }}>
          <Sparkles className="w-4 h-4" />
          {tr.badge}
        </div>
        <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--text)' }}>
          {tr.title}
        </h1>
        <p className="text-base" style={{ color: 'var(--secondary)' }}>
          {tr.desc}
        </p>
      </div>

      {!done ? (
        <div className="rounded-2xl border p-6 space-y-6"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>

          {/* Genre */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>
              <Film className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              {tr.genreLabel} <span style={{ color: 'var(--brand)' }}>*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {tr.genres.map(g => (
                <Chip key={g} label={g} active={genre === g} color="amber" onClick={() => setGenre(g)} />
              ))}
            </div>
            {error && <p className="text-xs mt-2" style={{ color: 'var(--brand)' }}>{error}</p>}
          </div>

          {/* Format */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>
              <Calendar className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              {tr.formatLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {tr.formats.map(f => (
                <Chip key={f} label={f} active={format === f} color="blue" onClick={() => setFormat(format === f ? '' : f)} />
              ))}
            </div>
          </div>

          {/* City */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold mb-2" style={{ color: 'var(--text)' }}>
              <MapPin className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              {tr.cityLabel}
            </label>
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder={tr.cityPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 border"
              style={{
                background: 'var(--input-bg)',
                color: 'var(--text)',
                borderColor: 'var(--border)',
              }}
            />
          </div>

          {/* Experience */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>
              <User className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              {tr.expLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {tr.experience.map(e => (
                <Chip key={e} label={e} active={experience === e} color="emerald" onClick={() => setExp(experience === e ? '' : e)} />
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!genre || loading}
            className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
            style={{ background: 'var(--brand)' }}
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" />{tr.loading}</>
            ) : (
              <><Sparkles className="w-5 h-5" />{tr.submit}</>
            )}
          </button>
        </div>

      ) : (
        <div className="space-y-4 animate-fadeIn">
          {results.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--muted)' }}>
              <p className="text-lg">{tr.empty}</p>
              <p className="text-sm mt-1">{tr.emptyHint}</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: '#16a34a' }}>
                <CheckCircle className="w-5 h-5" />
                {tr.found(results.length)}
              </div>

              {results.map((rec, i) => (
                <div key={rec.festival.id} className="rounded-2xl border p-5 space-y-3"
                  style={{ background: 'var(--card-bg)', borderColor: 'var(--border)' }}>

                  {/* Title row */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--brand-light)', color: 'var(--brand)' }}>
                        #{i + 1}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>
                        {rec.festival.isOnline ? 'Online' : rec.festival.city}
                        {' · '}{tr.months[rec.festival.month]}
                      </span>
                    </div>
                    <h3 className="text-base font-bold" style={{ color: 'var(--text)' }}>
                      {rec.festival.name}
                    </h3>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {rec.festival.genre.slice(0, 3).map(g => (
                        <span key={g} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: 'var(--surface)', color: 'var(--secondary)' }}>
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Reason */}
                  <div className="rounded-xl p-3" style={{ background: 'var(--brand-light)' }}>
                    <p className="text-xs font-semibold mb-1 flex items-center gap-1" style={{ color: 'var(--brand)' }}>
                      <Sparkles className="w-3 h-3" /> {tr.whyTitle}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--text)' }}>{rec.reason}</p>
                  </div>

                  {/* Tip */}
                  {rec.tip && (
                    <div className="rounded-xl p-3" style={{ background: 'var(--surface)', borderLeft: '3px solid var(--brand)' }}>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--brand)' }}>💡 {tr.tipTitle}</p>
                      <p className="text-sm" style={{ color: 'var(--secondary)' }}>{rec.tip}</p>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-2 pt-1">
                    <Link href={`/festivals/${rec.festival.slug}`}
                      className="flex-1 py-2 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-1 text-white transition-opacity hover:opacity-80"
                      style={{ background: 'var(--dark)' }}>
                      {tr.details} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link href="/apply"
                      className="flex-1 py-2 rounded-xl text-sm font-medium text-center border transition-colors hover:opacity-80"
                      style={{ borderColor: 'var(--brand)', color: 'var(--brand)' }}>
                      {tr.applyBtn}
                    </Link>
                  </div>
                </div>
              ))}
            </>
          )}

          <button onClick={reset}
            className="w-full py-3 rounded-xl text-sm font-medium border transition-colors hover:opacity-80"
            style={{ borderColor: 'var(--border)', color: 'var(--secondary)' }}>
            {tr.tryAgain}
          </button>
        </div>
      )}
    </div>
  )
}
