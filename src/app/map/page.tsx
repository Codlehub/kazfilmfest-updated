'use client'
import { useState, useEffect, useRef } from 'react'
import { MapPin, ExternalLink, Calendar, List, Map } from 'lucide-react'
import Link from 'next/link'

const FESTIVALS = [
  { slug: 'eurasia-iff', name: 'Евразия IFF', city: 'Алматы', lat: 43.2220, lng: 76.8512, month: 'Сентябрь', color: '#D85A30', type: 'Международный', upcoming: true },
  { slug: 'astana-iff', name: 'Astana IFF', city: 'Астана', lat: 51.1801, lng: 71.4460, month: 'Октябрь', color: '#6366f1', type: 'Индустриальный', upcoming: true },
  { slug: 'astana-eco-film', name: 'Astana Eco Film', city: 'Астана', lat: 51.1282, lng: 71.4305, month: 'Июнь', color: '#10b981', type: 'Экологический', upcoming: false },
  { slug: 'turan-film-festival', name: 'Turan Film Festival', city: 'Алматы', lat: 43.2566, lng: 76.9286, month: 'Май', color: '#f59e0b', type: 'Тюркский мир', upcoming: false },
  { slug: 'almaty-film-festival', name: 'Almaty Film Festival', city: 'Алматы', lat: 43.2551, lng: 76.9126, month: 'Ноябрь', color: '#8b5cf6', type: 'Городской', upcoming: true },
]

function LeafletMap({ selected, onSelect }: { selected: typeof FESTIVALS[0] | null; onSelect: (f: typeof FESTIVALS[0]) => void }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Динамически загружаем Leaflet
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)

    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => {
      const L = (window as any).L
      if (!mapRef.current) return

      const map = L.map(mapRef.current, {
        center: [48.0, 68.0],
        zoom: 5,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map)

      FESTIVALS.forEach(fest => {
        const icon = L.divIcon({
          html: `<div style="
            background: ${fest.color};
            width: 36px;
            height: 36px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          "><span style="transform: rotate(45deg); display: block; text-align: center; line-height: 30px; font-size: 14px;">🎬</span></div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          popupAnchor: [0, -36],
        })

        const marker = L.marker([fest.lat, fest.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: sans-serif; min-width: 160px;">
              <strong style="font-size: 14px;">${fest.name}</strong><br/>
              <span style="color: #666; font-size: 12px;">📍 ${fest.city} · ${fest.month} 2025</span><br/>
              <span style="
                display: inline-block;
                margin-top: 6px;
                padding: 2px 8px;
                border-radius: 12px;
                background: #fff3e0;
                color: #e65100;
                font-size: 11px;
              ">${fest.type}</span>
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

  // При выборе фестиваля — летим к нему
  useEffect(() => {
    if (selected && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selected.lat, selected.lng], 12, { duration: 1.2 })
    }
  }, [selected])

  return <div ref={mapRef} style={{ height: '460px', width: '100%', zIndex: 0 }} className="rounded-t-2xl"/>
}

export default function MapPage() {
  const [selected, setSelected] = useState<typeof FESTIVALS[0] | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title mb-2 flex items-center gap-2">
            <MapPin size={24} className="text-brand-500"/>Карта фестивалей
          </h1>
          <p className="text-[var(--muted)]">Кинофестивали Казахстана на интерактивной карте</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('map')} className={`tab-item ${view === 'map' ? 'active' : ''}`}>
            <Map size={14}/> Карта
          </button>
          <button onClick={() => setView('list')} className={`tab-item ${view === 'list' ? 'active' : ''}`}>
            <List size={14}/> Список
          </button>
        </div>
      </div>

      {view === 'map' && (
        <div className="animate-fadeIn">
          <div className="card overflow-hidden mb-6 animate-fadeInUp stagger-1">
            <LeafletMap selected={selected} onSelect={setSelected}/>

            {/* Выбранный фестиваль */}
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
                      Перейти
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
                Нажмите на маркер чтобы увидеть информацию о фестивале
              </div>
            )}
          </div>

          {/* Легенда */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 animate-fadeInUp stagger-2">
            {FESTIVALS.map(f => (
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
          {FESTIVALS.map((fest, i) => (
            <div key={fest.slug} className={`card-hover p-5 animate-fadeInUp stagger-${Math.min(i + 1, 6)}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: fest.color }}/>
                <span className="text-xs text-[var(--muted)]">{fest.type}</span>
                {fest.upcoming && <span className="badge bg-emerald-50 text-emerald-700">Upcoming</span>}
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
                  Подробнее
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
