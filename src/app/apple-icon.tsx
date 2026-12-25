import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Значок для домашнего экрана iPhone
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0D0D0D', color: '#E58A6A', fontSize: 96, fontWeight: 700 }}>
        KF
      </div>
    ),
    size
  )
}
