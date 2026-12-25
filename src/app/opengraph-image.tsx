import { ImageResponse } from 'next/og'

export const alt = 'KazFilmFest — film festivals of Kazakhstan'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Карточка сайта для соцсетей и мессенджеров. Текст на латинице:
// встроенный шрифт next/og не содержит кириллицы
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#0D0D0D', color: '#FFFFFF' }}>
        <div style={{ display: 'flex', fontSize: 30, color: '#E58A6A', letterSpacing: 4 }}>KAZAKHSTAN · CINEMA · FESTIVALS</div>
        <div style={{ display: 'flex', fontSize: 120, fontWeight: 700, marginTop: 20 }}>KazFilmFest</div>
        <div style={{ display: 'flex', fontSize: 40, color: '#BBBBBB', marginTop: 16 }}>Film festivals of Kazakhstan on one platform</div>
        <div style={{ display: 'flex', width: 160, height: 10, background: '#D85A30', marginTop: 48 }} />
      </div>
    ),
    size
  )
}
