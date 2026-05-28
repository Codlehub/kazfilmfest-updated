'use client'
import { useState } from 'react'
import { MapPin, ExternalLink, Calendar } from 'lucide-react'
import Link from 'next/link'
import { useLang } from '@/lib/i18n'

const FESTIVALS = [
  { slug: 'eurasia-iff', name: 'Евразия IFF', city: 'Алматы', lat: 43.2220, lng: 76.8512, month: 'Сентябрь', color: '#D85A30', type: 'Международный', upcoming: true },
  { slug: 'astana-iff', name: 'Astana IFF', city: 'Астана', lat: 51.1801, lng: 71.4460, month: 'Октябрь', color: '#6366f1', type: 'Индустриальный', upcoming: true },
  { slug: 'astana-eco-film', name: 'Astana Eco Film', city: 'Астана', lat: 51.1282, lng: 71.4305, month: 'Июнь', color: '#10b981', type: 'Экологический', upcoming: false },
  { slug: 'turan-film-festival', name: 'Turan Film Festival', city: 'Алматы', lat: 43.2566, lng: 76.9286, month: 'Май', color: '#f59e0b', type: 'Тюркский мир', upcoming: false },
  { slug: 'almaty-film-festival', name: 'Almaty Film Festival', city: 'Алматы', lat: 43.2551, lng: 76.9126, month: 'Ноябрь', color: '#8b5cf6', type: 'Городской', upcoming: true },
]

const KZ_CITIES = [
  { name: 'Алматы', lat: 43.238, lng: 76.889, desc: 'Культурная столица, 3 фестиваля' },
  { name: 'Астана', lat: 51.180, lng: 71.446, desc: 'Столица, 2 фестиваля' },
  { name: 'Шымкент', lat: 42.317, lng: 69.590, desc: '3-й по величине город' },
  { name: 'Алматинская обл.', lat: 43.9, lng: 77.1, desc: 'Природные площадки' },
]

export default function MapPage() {
  const { t } = useLang()
  const [selected, setSelected] = useState<typeof FESTIVALS[0] | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')

  const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/кинофестивали+Казахстан/@51.18,71.44,6z`

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title mb-2 flex items-center gap-2"><MapPin size={24} className="text-brand-500"/>Карта фестивалей</h1>
          <p className="text-[var(--muted)]">Кинофестивали Казахстана на карте страны</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('map')} className={`tab-item ${view==='map'?'active':''}`}>Карта</button>
          <button onClick={() => setView('list')} className={`tab-item ${view==='list'?'active':''}`}>Список</button>
        </div>
      </div>

      {view === 'map' && (
        <div className="animate-fadeIn">
          {/* Interactive SVG map of Kazakhstan */}
          <div className="card overflow-hidden mb-6 animate-fadeInUp stagger-1">
            <div className="bg-gradient-to-br from-sky-50 to-emerald-50 p-6 relative" style={{minHeight:'420px'}}>
              <svg viewBox="0 0 900 500" className="w-full" style={{maxHeight:'400px'}}>
                {/* Kazakhstan outline simplified */}
                <path d="M 120 180 L 200 120 L 320 100 L 460 80 L 600 90 L 720 130 L 820 180 L 850 260 L 800 340 L 720 380 L 620 400 L 500 420 L 380 410 L 260 380 L 160 320 L 100 260 Z"
                  fill="#f0fdf4" stroke="#86efac" strokeWidth="2"/>
                {/* Caspian Sea */}
                <ellipse cx="95" cy="220" rx="30" ry="60" fill="#bfdbfe" opacity="0.6"/>
                <text x="65" y="225" fontSize="9" fill="#3b82f6">Каспий</text>
                {/* Aral Sea */}
                <ellipse cx="260" cy="310" rx="22" ry="14" fill="#bfdbfe" opacity="0.5"/>
                <text x="237" y="333" fontSize="8" fill="#3b82f6">Арал</text>
                {/* Balkhash */}
                <ellipse cx="580" cy="320" rx="55" ry="15" fill="#bfdbfe" opacity="0.6"/>
                <text x="555" y="345" fontSize="9" fill="#3b82f6">Балхаш</text>
                {/* Country label */}
                <text x="430" y="260" fontSize="18" fontWeight="600" fill="#16a34a" opacity="0.3" textAnchor="middle">КАЗАХСТАН</text>

                {/* Festival markers */}
                {FESTIVALS.map(fest => {
                  // Convert lat/lng to SVG coords
                  const x = ((fest.lng - 50) / 60) * 700 + 60
                  const y = ((55 - fest.lat) / 20) * 350 + 50
                  const isSelected = selected?.slug === fest.slug
                  return (
                    <g key={fest.slug} onClick={() => setSelected(selected?.slug === fest.slug ? null : fest)}
                      className="cursor-pointer" style={{filter: isSelected ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' : ''}}>
                      <circle cx={x} cy={y} r={isSelected ? 16 : 12}
                        fill={fest.color} stroke="white" strokeWidth="2.5"
                        style={{transition:'r 0.2s ease'}}/>
                      <text x={x} y={y+4} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">🎬</text>
                      <text x={x} y={y+24} textAnchor="middle" fontSize="9" fill="#374151" fontWeight="600">
                        {fest.name.split(' ')[0]}
                      </text>
                    </g>
                  )
                })}
              </svg>

              {/* Legend */}
              <div className="absolute bottom-3 left-3 bg-white/90 rounded-xl p-3 shadow-sm">
                <p className="text-xs font-semibold mb-2">Фестивали:</p>
                {FESTIVALS.map(f => (
                  <div key={f.slug} className="flex items-center gap-1.5 text-xs mb-1">
                    <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: f.color}}/>
                    {f.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Selected festival info */}
            {selected && (
              <div className="p-4 border-t border-[var(--border)] bg-white animate-slideInRight">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg">{selected.name}</h3>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1"><MapPin size={12}/>{selected.city}</p>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-0.5"><Calendar size={12}/>{selected.month} 2025</p>
                    <span className="badge bg-brand-50 text-brand-700 mt-2">{selected.type}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/festivals/${selected.slug}`} className="btn-primary text-sm">Перейти</Link>
                    <a href={`https://www.google.com/maps?q=${selected.lat},${selected.lng}`} target="_blank"
                      rel="noopener noreferrer" className="btn-outline text-sm flex items-center gap-1.5">
                      <ExternalLink size={13}/>Google Maps
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Open in Google Maps */}
          <div className="card p-5 text-center animate-fadeInUp stagger-2">
            <MapPin size={24} className="mx-auto text-brand-500 mb-2"/>
            <h3 className="font-display font-bold mb-1">Открыть в Google Maps</h3>
            <p className="text-sm text-[var(--muted)] mb-3">Посмотрите все фестивали на интерактивной карте Google</p>
            <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <ExternalLink size={15}/>Открыть Google Maps
            </a>
            <p className="text-xs text-[var(--muted)] mt-2">*Для работы с Google Maps API добавьте ключ в .env.local</p>
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
          {FESTIVALS.map((fest, i) => (
            <div key={fest.slug} className={`card-hover p-5 animate-fadeInUp stagger-${Math.min(i+1,6)}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{backgroundColor: fest.color}}/>
                <span className="text-xs text-[var(--muted)]">{fest.type}</span>
                {fest.upcoming && <span className="badge bg-emerald-50 text-emerald-700">Upcoming</span>}
              </div>
              <h3 className="font-display font-bold">{fest.name}</h3>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-1"><MapPin size={12}/>{fest.city}</p>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1"><Calendar size={12}/>{fest.month} 2025</p>
              <div className="flex gap-2 mt-3">
                <Link href={`/festivals/${fest.slug}`} className="btn-primary text-sm flex-1 justify-center">Подробнее</Link>
                <a href={`https://www.google.com/maps?q=${fest.lat},${fest.lng}`} target="_blank" rel="noopener noreferrer"
                  className="btn-outline text-sm px-3"><ExternalLink size={13}/></a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
