'use client'
// src/components/festivals/KazakhstanMap.tsx
import { useState } from 'react'
import Link from 'next/link'
import { MONTHS_RU } from '@/lib/utils'

interface FestivalMarker {
  id: string; name: string; city: string
  lat: number; lng: number; slug: string
  month: number; type: string
}

interface Props { festivals: FestivalMarker[] }

// Kazakhstan approx bounding box: lat 40.5–55.5, lng 50.0–87.5
function toSVG(lat: number, lng: number): [number, number] {
  const svgW = 800, svgH = 450
  const latMin = 40.0, latMax = 56.0
  const lngMin = 49.0, lngMax = 88.0
  const x = ((lng - lngMin) / (lngMax - lngMin)) * svgW
  const y = svgH - ((lat - latMin) / (latMax - latMin)) * svgH
  return [x, y]
}

const TYPE_COLORS: Record<string, string> = {
  INTERNATIONAL: '#D85A30',
  ECOLOGICAL: '#085041',
  YOUTH: '#633806',
  URBAN: '#3C3489',
  NATIONAL: '#0C447C',
  ONLINE: '#7F77DD',
}

export function KazakhstanMap({ festivals }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div className="relative bg-surface rounded-2xl border border-[var(--border)] overflow-hidden p-4">
      <svg viewBox="0 0 800 450" className="w-full h-auto kz-map" style={{ maxHeight: 420 }}>
        {/* Kazakhstan outline - simplified polygon */}
        <path
          d="M155,65 L175,55 L210,50 L250,45 L310,40 L380,38 L440,42 L500,48 L560,55 L600,65 L640,80 L670,100 L690,125 L700,155 L695,185 L680,210 L660,230 L640,245 L615,255 L590,260 L560,265 L530,270 L500,275 L470,285 L450,300 L440,320 L435,345 L430,365 L415,375 L395,370 L375,360 L355,350 L330,355 L305,365 L275,370 L250,365 L225,355 L200,345 L175,335 L155,320 L135,300 L120,275 L110,250 L108,220 L112,190 L120,165 L130,140 L135,115 L145,90 Z"
          fill="#EEF2E6"
          stroke="#C8D5B0"
          strokeWidth="1.5"
        />
        {/* Grid lines */}
        {[0,1,2,3].map(i => (
          <line key={`h${i}`} x1="100" y1={120+i*80} x2="710" y2={120+i*80} stroke="#DDE3D0" strokeWidth="0.5" strokeDasharray="4,4" />
        ))}
        {[0,1,2,3,4].map(i => (
          <line key={`v${i}`} x1={150+i*120} y1="40" x2={150+i*120} y2="390" stroke="#DDE3D0" strokeWidth="0.5" strokeDasharray="4,4" />
        ))}

        {/* Festival markers */}
        {festivals.map(f => {
          const [x, y] = toSVG(f.lat, f.lng)
          const isHovered = hovered === f.id
          const color = TYPE_COLORS[f.type] || '#D85A30'
          return (
            <g key={f.id} onMouseEnter={() => setHovered(f.id)} onMouseLeave={() => setHovered(null)}>
              <circle cx={x} cy={y} r={isHovered ? 18 : 14} fill={color} fillOpacity="0.15" />
              <circle cx={x} cy={y} r={isHovered ? 9 : 7} fill={color} />
              <circle cx={x} cy={y} r={isHovered ? 9 : 7} fill="white" fillOpacity="0.3" />
              {isHovered && (
                <g>
                  <rect x={x-60} y={y-52} width={120} height={40} rx="6" fill="white" filter="drop-shadow(0 2px 6px rgba(0,0,0,0.12))" />
                  <text x={x} y={y-36} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1a1a1a">{f.name}</text>
                  <text x={x} y={y-22} textAnchor="middle" fontSize="10" fill="#888">{f.city} · {MONTHS_RU[f.month]}</text>
                </g>
              )}
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 px-2">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <span className="w-3 h-3 rounded-full" style={{ background: color }} />
            {type === 'INTERNATIONAL' ? 'Международный' :
             type === 'ECOLOGICAL' ? 'Экологический' :
             type === 'YOUTH' ? 'Молодёжный' :
             type === 'URBAN' ? 'Городской' :
             type === 'NATIONAL' ? 'Национальный' : 'Онлайн'}
          </div>
        ))}
      </div>
    </div>
  )
}
