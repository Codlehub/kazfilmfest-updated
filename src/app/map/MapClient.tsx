'use client'
import { useState, useEffect, useRef } from 'react'
import { MapPin, ExternalLink, Calendar, List, Map } from 'lucide-react'
import Link from 'next/link'
import { useLang } from '@/lib/i18n'

const TYPE_COLORS: Record<string, string> = {
  INTERNATIONAL: '#D85A30',
  NATIONAL:      '#6366f1',
  ECOLOGICAL:    '#10b981',
  YOUTH:         '#f59e0b',
  URBAN:         '#8b5cf6',
  ONLINE:        '#06b6d4',
}

const MONTH_NAMES: Record<string, Record<number, string>> = {
  ru: { 1:'Январь',2:'Февраль',3:'Март',4:'Апрель',5:'Май',6:'Июнь',7:'Июль',8:'Август',9:'Сентябрь',10:'Октябрь',11:'Ноябрь',12:'Декабрь' },
  en: { 1:'January',2:'February',3:'March',4:'April',5:'May',6:'June',7:'July',8:'August',9:'September',10:'October',11:'November',12:'December' },
  kz: { 1:'Қаңтар',2:'Ақпан',3:'Наурыз',4:'Сәуір',5:'Мамыр',6:'Маусым',7:'Шілде',8:'Тамыз',9:'Қыркүйек',10:'Қазан',11:'Қараша',12:'Желтоқсан' },
}

const TYPE_LABELS: Record<string, Record<string, string>> = {
  INTERNATIONAL: { ru: 'Международный', en: 'International', kz: 'Халықаралық' },
  NATIONAL:      { ru: 'Национальный',  en: 'National',      kz: 'Ұлттық' },
  ECOLOGICAL:    { ru: 'Экологический', en: 'Ecological',    kz: 'Экологиялық' },
  YOUTH:         { ru: 'Молодёжный',    en: 'Youth',         kz: 'Жастар' },
  URBAN:         { ru: 'Городской',     en: 'Urban',         kz: 'Қалалық' },
  ONLINE:        { ru: 'Онлайн',        en: 'Online',        kz: 'Онлайн' },
}

interface FestivalItem {
  slug: string
  name: string
  nameKz: string | null
  city: string
  lat: number
  lng: number
  month: number
  type: string
  color: string
  upcoming: boolean
  monthName: string
  typeName: string
}

function LeafletMap({ festivals, selected, onSelect }: {
  festivals: FestivalItem[]
  selected: FestivalItem | null
  onSelect: (f: FestivalItem) => void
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
              <span style="color:#666;font-size:12px;">📍 ${fest.city} · ${fest.monthName}</span><br/>
              <span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:12px;background:#fff3e0;color:#e65100;font-size:11px;">${fest.typeName}</span>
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

interface Props {
  festivals: {
    slug: string
    name: string
    nameKz: string | null
    city: string
    lat: number
    lng: number
    month: number
    type: string
  }[]
}

export function MapClient({ festivals: rawFestivals }: Props) {
  const { t, lang } = useLang()
  const [selected, setSelected] = useState<FestivalItem | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')

  const currentMonth = new Date().getMonth() + 1

  const festivals: FestivalItem[] = rawFestivals.map(f => ({
    ...f,
    color:     TYPE_COLORS[f.type] ?? '#D85A30',
    upcoming:  f.month >= currentMonth,
    monthName: MONTH_NAMES[lang]?.[f.month] ?? String(f.month),
    typeName:  TYPE_LABELS[f.type]?.[lang] ?? f.type,
    name:      lang === 'kz' && f.nameKz ? f.nameKz : f.name,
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
                      <span className="text-xs text-[var(--muted)]">{selected.typeName}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg">{selected.name}</h3>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-0.5">
                      <MapPin size={12}/>{selected.city}
                    </p>
                    <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                      <Calendar size={12}/>{selected.monthName}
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

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 animate-fadeInUp stagger-2">
            {festivals.map(f => (
              <button key={f.slug} onClick={() => setSelected(f)}
                className={`card p-3 text-left transition-all hover:shadow-md ${selected?.slug === f.slug ? 'ring-2 ring-brand-400' : ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: f.color }}/>
                  <span className="text-xs font-semibold truncate">{f.name}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{f.city} · {f.monthName}</p>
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
                <span className="text-xs text-[var(--muted)]">{fest.typeName}</span>
                {fest.upcoming && <span className="badge bg-emerald-50 text-emerald-700">{t('mapUpcoming')}</span>}
              </div>
              <h3 className="font-display font-bold">{fest.name}</h3>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1 mt-1">
                <MapPin size={12}/>{fest.city}
              </p>
              <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                <Calendar size={12}/>{fest.monthName}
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
