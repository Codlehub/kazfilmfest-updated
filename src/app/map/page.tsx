'use client'
import { useState, useEffect, useRef } from 'react'
import { MapPin, ExternalLink, Calendar, List, Map } from 'lucide-react'
import Link from 'next/link'
import { useLang } from '@/lib/i18n'

const FESTIVAL_DATA = [
  { slug: 'eurasia-iff',         nameKey: 'mapFest1',  city: 'Алматы', lat: 43.2220, lng: 76.8512, monthKey: 'mapSeptember', color: '#D85A30', typeKey: 'mapTypeIntl',    upcoming: true },
  { slug: 'astana-iff',          nameKey: 'mapFest2',  city: 'Астана', lat: 51.1801, lng: 71.4460, monthKey: 'mapOctober',   color: '#6366f1', typeKey: 'mapTypeIndustry', upcoming: true },
  { slug: 'astana-eco-film',     nameKey: 'mapFest3',  city: 'Астана', lat: 51.1282, lng: 71.4305, monthKey: 'mapJune',      color: '#10b981', typeKey: 'mapTypeEco',      upcoming: false },
  { slug: 'turan-film-festival', nameKey: 'mapFest4',  city: 'Алматы', lat: 43.2566, lng: 76.9286, monthKey: 'mapMay',       color: '#f59e0b', typeKey: 'mapTypeTurkic',   upcoming: false },
  { slug: 'almaty-film-festival',nameKey: 'mapFest5',  city: 'Алматы', lat: 43.2551, lng: 76.9126, monthKey: 'mapNovember',  color: '#8b5cf6', typeKey: 'mapTypeUrban',    upcoming: true },
]

type FestivalData = typeof FESTIVAL_DATA[0]
type Festival = FestivalData & { name: string; month: string; type: string }

function LeafletMap({ festivals, selected, onSelect }: {
  festivals: Festival[]
  selected: Festival | null
  onSelect: (f: Festival) => void
}) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)

    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => {
      const L = (window as any).L
      if (!mapRef.current) return

      const map = L.map(mapRef.current, { center: [48.0, 68.0], zoom: 5, zoomControl: true })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map)

      festivals.forEach(fest => {
        const icon = L.divIcon({
          html: `<div style="
            background: ${fest.color};
            width: 36px; height: 36px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          "><span style="transform:rotate(45deg);display:block;text-align:center;line-height:30px;font-size:14px;">🎬</span></div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          popupAnchor: [0, -36],
        })

        const marker = L.marker([fest.lat, fest.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:sans-serif;min-width:160px;">
              <strong style="font-size:14px;">${fest.name}</strong><br/>
              <span style="color:#666;font-size:12px;">📍 ${fest.city} · ${fest.month} 2025</span><br/>
              <span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:12px;background:#fff3e0;color:#e65100;font-size:11px;">${fest.type}</span>
            </div>
          `)

        marker.on('click', () => onSelect(fest))
      })

      mapInstanceRef.current = map
    }
    document.head.appendChild(script)

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (selected && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selected.lat, selected.lng], 12, { duration: 1.2 })
    }
  }, [selected])

  return <div ref={mapRef} style={{ height: '460px', width: '100%', zIndex: 0 }} className="rounded-t-2xl"/>
}

export default function MapPage() {
  const { t } = useLang()
  const [selected, setSelected] = useState<Festival | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')

  const festivals: Festival[] = FESTIVAL_DATA.map(f => ({
    ...f,
    name:  t(f.nameKey  as any),
    month: t(f.monthKey as any),
    type:  t(f.typeKey  as any),
  }))

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title mb-2 flex items-center gap-2">
            <MapPin size={24} className="text-brand-500"/> {t('mapTitle')}
          </h1>
          <p className="text-[var(--muted)]">{t('mapDesc')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('map')} className={`tab-item ${view === 'map' ? 'active' : ''}`}>
            <Map size={14}/> {t('mapViewMap')}
          </button>
          <button onClick={() => setView('list')} className={`tab-item ${view === 'list' ? 'active' : ''}`}>
            <List size={14}/> {t('mapViewList')}
          </button>
        </div>
      </div>

      {view === 'map' && (
        <div className="animate-fadeIn">
          <div className="card overflow-hidden mb-6 animate-fadeInUp stagger-1">
            <LeafletMap festivals={festivals} selected={selected} onSelect={setSelected}/>

            {selected ? (
              <div className="p-4 border-t border-[var(--border)] bg-white animate-fadeIn">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selected.color }}/>
                      <span className="text-xs text-[var(--muted)]">{selected.type}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg">{selected.name}</h3>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-0.5">
                      <MapPin size={12}/>{selected.city}
                    </p>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                      <Calendar size={12}/>{selected.month} 2025
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/festivals/${selected.slug}`} className="btn-primary text-sm">
                      {t('mapGo')}
                    </Link>
                    <a href={`https://www.google.com/maps?q=${selected.lat},${selected.lng}`}
                      target="_blank" rel="noopener noreferrer"
                      className="btn-outline text-sm flex items-center gap-1.5">
                      <ExternalLink size={13}/>Maps
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 border-t border-[var(--border)] text-center text-xs text-[var(--muted)]">
                {t('mapClickHint')}
              </div>
            )}
          </div>

          {/* Легенда */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 animate-fadeInUp stagger-2">
            {festivals.map(f => (
              <button key={f.slug} onClick={() => setSelected(f)}
                className={`card p-3 text-left transition-all hover:shadow-md ${selected?.slug === f.slug ? 'ring-2 ring-brand-400' : ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: f.color }}/>
                  <span className="text-xs font-semibold truncate">{f.name}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{f.city} · {f.month}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
          {festivals.map((fest, i) => (
            <div key={fest.slug} className={`card-hover p-5 animate-fadeInUp stagger-${Math.min(i + 1, 6)}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: fest.color }}/>
                <span className="text-xs text-[var(--muted)]">{fest.type}</span>
                {fest.upcoming && <span className="badge bg-emerald-50 text-emerald-700">{t('mapUpcoming')}</span>}
              </div>
              <h3 className="font-display font-bold">{fest.name}</h3>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-1">
                <MapPin size={12}/>{fest.city}
              </p>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                <Calendar size={12}/>{fest.month} 2025
              </p>
              <div className="flex gap-2 mt-3">
                <Link href={`/festivals/${fest.slug}`} className="btn-primary text-sm flex-1 justify-center">
                  {t('details')}
                </Link>
                <a href={`https://www.google.com/maps?q=${fest.lat},${fest.lng}`}
                  target="_blank" rel="noopener noreferrer" className="btn-outline text-sm px-3">
                  <ExternalLink size={13}/>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
