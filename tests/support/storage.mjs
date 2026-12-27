// Заглушка Supabase Storage: только запросы, которые делает сайт.
// Всё, кроме публичных и подписанных ссылок, требует ключ service_role
import http from 'node:http'
import crypto from 'node:crypto'

export const SERVICE_KEY = 'test-service-key'
const buckets = {
  applications: { public: true, objects: new Map() },
  'private-files': { public: false, objects: new Map() },
}
const uploadTokens = new Map()
const signTokens = new Map()

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
}
const send = (res, code, body, headers = {}) => { res.writeHead(code, { ...cors, ...headers }); res.end(body) }
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), { 'Content-Type': 'application/json' })
const readBody = req => new Promise(resolve => {
  const chunks = []
  req.on('data', c => chunks.push(c))
  req.on('end', () => resolve(Buffer.concat(chunks)))
})
const isService = req => req.headers.authorization === `Bearer ${SERVICE_KEY}` || req.headers.apikey === SERVICE_KEY

export function startStorage(port) {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') return send(res, 204, '')
    const url = new URL(req.url, 'http://127.0.0.1')
    const path = decodeURIComponent(url.pathname).replace(/^\/storage\/v1/, '')
    let m

    if (req.method === 'GET' && path === '/__state') {
      return json(res, 200, Object.fromEntries(Object.entries(buckets).map(([k, b]) => [k, [...b.objects.keys()].sort()])))
    }

    if (req.method === 'POST' && (m = path.match(/^\/object\/upload\/sign\/([^/]+)\/(.+)$/))) {
      if (!isService(req)) return json(res, 403, { message: 'new row violates row-level security policy' })
      const token = crypto.randomUUID()
      uploadTokens.set(token, { bucket: m[1], name: m[2] })
      return json(res, 200, { url: `/object/upload/sign/${m[1]}/${m[2]}?token=${token}` })
    }
    if (req.method === 'PUT' && (m = path.match(/^\/object\/upload\/sign\/([^/]+)\/(.+)$/))) {
      const token = url.searchParams.get('token')
      const t = uploadTokens.get(token)
      if (!t || t.bucket !== m[1] || t.name !== m[2]) return json(res, 400, { message: 'Invalid signature' })
      uploadTokens.delete(token)
      buckets[m[1]].objects.set(m[2], { body: await readBody(req), type: req.headers['content-type'] || 'application/octet-stream' })
      return json(res, 200, { Key: `${m[1]}/${m[2]}` })
    }
    if (req.method === 'POST' && (m = path.match(/^\/object\/sign\/([^/]+)\/(.+)$/))) {
      if (!isService(req)) return json(res, 400, { message: 'Object not found' })
      if (!buckets[m[1]]?.objects.has(m[2])) return json(res, 400, { message: 'Object not found' })
      const token = crypto.randomUUID()
      signTokens.set(token, { bucket: m[1], name: m[2] })
      return json(res, 200, { signedURL: `/object/sign/${m[1]}/${m[2]}?token=${token}` })
    }
    if (req.method === 'GET' && (m = path.match(/^\/object\/sign\/([^/]+)\/(.+)$/))) {
      const t = signTokens.get(url.searchParams.get('token'))
      const obj = t && t.bucket === m[1] && t.name === m[2] && buckets[m[1]].objects.get(m[2])
      if (!obj) return json(res, 400, { message: 'Invalid signature' })
      return send(res, 200, obj.body, { 'Content-Type': obj.type })
    }
    if (req.method === 'GET' && (m = path.match(/^\/object\/public\/([^/]+)\/(.+)$/))) {
      const obj = buckets[m[1]]?.public && buckets[m[1]].objects.get(m[2])
      if (!obj) return json(res, 400, { message: 'Object not found' })
      return send(res, 200, obj.body, { 'Content-Type': obj.type })
    }
    if (req.method === 'POST' && (m = path.match(/^\/object\/list\/([^/]+)$/))) {
      if (!isService(req)) return json(res, 200, [])
      const { prefix = '', limit = 100, offset = 0 } = JSON.parse((await readBody(req)).toString() || '{}')
      const base = prefix ? prefix.replace(/\/$/, '') + '/' : ''
      const entries = new Map()
      for (const [name, obj] of buckets[m[1]].objects) {
        if (!name.startsWith(base)) continue
        const rest = name.slice(base.length)
        const seg = rest.split('/')[0]
        entries.set(seg, rest.includes('/')
          ? { name: seg, id: null, metadata: null }
          : { name: seg, id: crypto.randomUUID(), metadata: { size: obj.body.length, mimetype: obj.type } })
      }
      return json(res, 200, [...entries.values()].sort((a, b) => a.name.localeCompare(b.name)).slice(offset, offset + limit))
    }
    if (req.method === 'DELETE' && (m = path.match(/^\/object\/([^/]+)$/))) {
      if (!isService(req)) return json(res, 403, { message: 'unauthorized' })
      const { prefixes = [] } = JSON.parse((await readBody(req)).toString() || '{}')
      const removed = prefixes.filter(p => buckets[m[1]]?.objects.delete(p))
      return json(res, 200, removed.map(name => ({ name })))
    }
    if (req.method === 'GET' && (m = path.match(/^\/object\/([^/]+)\/(.+)$/))) {
      if (!isService(req)) return json(res, 400, { message: 'Object not found' })
      const obj = buckets[m[1]]?.objects.get(m[2])
      if (!obj) return json(res, 400, { message: 'Object not found' })
      return send(res, 200, obj.body, { 'Content-Type': obj.type })
    }
    if ((req.method === 'POST' || req.method === 'PUT') && (m = path.match(/^\/object\/([^/]+)\/(.+)$/))) {
      if (!isService(req)) return json(res, 403, { message: 'new row violates row-level security policy' })
      buckets[m[1]].objects.set(m[2], { body: await readBody(req), type: req.headers['content-type'] || 'application/octet-stream' })
      return json(res, 200, { Key: `${m[1]}/${m[2]}` })
    }
    json(res, 404, { message: `mock: ${req.method} ${path} не реализован` })
  })
  return new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', () => resolve(server)))
}
