// src/app/api/news/route.ts
import { NextResponse } from 'next/server'

const QUERIES = [
  'кинофестиваль Казахстан',
  'казахстанское кино фестиваль',
  'Евразия IFF',
  'Astana film festival',
]

async function fetchRSS(query: string) {
  const encoded = encodeURIComponent(query)
  const url = `https://news.google.com/rss/search?q=${encoded}&hl=ru&gl=KZ&ceid=KZ:ru`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    next: { revalidate: 3600 }, // кэш 1 час
  })
  if (!res.ok) return []
  const xml = await res.text()
  return parseRSS(xml)
}

function parseRSS(xml: string) {
  const items: any[] = []
  const itemRegex = /<item>([\s\S]*?)<\/item>/g
  let match

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1]

    const title = decode(extract(item, 'title'))
    const link = extract(item, 'link') || extract(item, 'guid')
    const pubDate = extract(item, 'pubDate')
    const source = extract(item, 'source') || extractAttr(item, 'source', 'url') || 'Google News'
    const description = decode(stripTags(extract(item, 'description') || ''))

    if (!title || !link) continue

    // Извлекаем изображение из description если есть
    const imgMatch = item.match(/<img[^>]+src="([^"]+)"/)
    const image = imgMatch ? imgMatch[1] : null

    items.push({
      id: Buffer.from(link).toString('base64').slice(0, 16),
      title: title.replace(/\s*-\s*[^-]+$/, ''), // убираем " - Источник" в конце
      description: description.slice(0, 200) || '',
      link,
      source,
      image,
      date: pubDate ? new Date(pubDate).toLocaleDateString('ru', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
      dateRaw: pubDate ? new Date(pubDate).getTime() : 0,
    })
  }

  return items
}

function extract(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>|<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))
  return (match?.[1] || match?.[2] || '').trim()
}

function extractAttr(xml: string, tag: string, attr: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*${attr}="([^"]+)"`))
  return match?.[1] || ''
}

function stripTags(str: string): string {
  return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function decode(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
}

export async function GET() {
  try {
    const results = await Promise.allSettled(QUERIES.map(q => fetchRSS(q)))

    const allItems: any[] = []
    const seenTitles = new Set<string>()

    for (const result of results) {
      if (result.status === 'fulfilled') {
        for (const item of result.value) {
          const key = item.title.slice(0, 40).toLowerCase()
          if (!seenTitles.has(key)) {
            seenTitles.add(key)
            allItems.push(item)
          }
        }
      }
    }

    // Сортируем по дате — свежие первыми
    allItems.sort((a, b) => b.dateRaw - a.dateRaw)

    return NextResponse.json({ news: allItems.slice(0, 20) })
  } catch (error) {
    console.error('News fetch error:', error)
    return NextResponse.json({ news: [] })
  }
}
