// npm test: поднимает пустую базу и заглушки хранилища и почты, собирает сайт, запускает его и прогоняет tests/*.test.mjs.
// Рабочая база не участвует: DATABASE_URL из .env и .env.local перекрывается, а чужой адрес базы раннер не примет.
//   TEST_DATABASE_URL — готовый локальный Postgres. Без него запускается PGlite (Postgres внутри Node)
//   --no-build        — взять сборку от прошлого запуска
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { startMail } from './support/mail.mjs'
import { SERVICE_KEY, startStorage } from './support/storage.mjs'

const PORT = { site: 3100, db: 55433, storage: 54398, smtp: 2525, mail: 2526 }
const root = path.resolve(import.meta.dirname, '..')
const children = []
let tmp

const step = text => console.log(`\n▶ ${text}`)
const isWindows = process.platform === 'win32'

function start(command, args, env, log) {
  const options = { cwd: root, env, stdio: log ? ['ignore', log, log] : 'inherit' }
  // Пакетные команды (npx) на Windows запускаются только через оболочку
  const child = isWindows && command === 'npx'
    ? spawn([command, ...args].join(' '), { ...options, shell: true })
    : spawn(command, args, options)
  children.push(child)
  return child
}

function run(command, args, env) {
  return new Promise((resolve, reject) => {
    start(command, args, env).once('error', reject).once('exit', code => resolve(code ?? 1))
  })
}

async function must(command, args, env) {
  const code = await run(command, args, env)
  if (code) throw new Error(`${command} ${args.join(' ')}: код ${code}`)
}

const portOpen = port => new Promise(resolve => {
  const socket = net.connect(port, '127.0.0.1')
  socket.once('connect', () => { socket.destroy(); resolve(true) }).once('error', () => resolve(false))
})

async function waitFor(what, check, seconds) {
  for (let i = 0; i < seconds * 4; i++) {
    if (await check()) return
    await new Promise(r => setTimeout(r, 250))
  }
  throw new Error(`${what}: не дождались за ${seconds} с`)
}

function stopAll() {
  for (const child of children) {
    if (child.exitCode !== null || !child.pid) continue
    // На Windows у npx есть дочерний процесс: без /T он остался бы работать
    if (isWindows) spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    else child.kill()
  }
}

async function main() {
  const external = process.env.TEST_DATABASE_URL
  if (external && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(external).hostname)) {
    throw new Error('TEST_DATABASE_URL должен указывать на этот компьютер: тесты стирают базу')
  }
  for (const [name, port] of Object.entries(PORT)) {
    if (name === 'db' && external) continue
    if (await portOpen(port)) throw new Error(`Порт ${port} занят: возможно, тесты уже идут`)
  }

  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kff-tests-'))
  const siteLog = path.join(tmp, 'site.log')

  const env = {
    ...process.env,
    DATABASE_URL: external || `postgresql://postgres:postgres@127.0.0.1:${PORT.db}/postgres?sslmode=disable&connection_limit=1&pgbouncer=true`,
    NEXTAUTH_URL: `http://localhost:${PORT.site}`,
    NEXTAUTH_SECRET: randomBytes(32).toString('hex'),
    NEXT_PUBLIC_APP_URL: '',
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${PORT.storage}`,
    SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY,
    OPENAI_API_KEY: '', // Чат в тестах не ходит в OpenAI и не тратит деньги
    SMTP_HOST: '127.0.0.1', SMTP_PORT: String(PORT.smtp), SMTP_USER: '', SMTP_PASS: '',
    EMAIL_FROM: 'KazFilmFest <test@example.com>',
    NEXT_TELEMETRY_DISABLED: '1',
    TEST_SITE: `http://localhost:${PORT.site}`,
    TEST_STORAGE: `http://127.0.0.1:${PORT.storage}`,
    TEST_MAIL: `http://127.0.0.1:${PORT.mail}`,
  }

  step('База, хранилище и почта')
  await startStorage(PORT.storage)
  await startMail(PORT.smtp, PORT.mail)
  if (!external) {
    const log = fs.openSync(path.join(tmp, 'db.log'), 'w')
    start('npx', ['--yes', '-p', '@electric-sql/pglite@0.6.4', '-p', '@electric-sql/pglite-socket@0.3.5',
      'pglite-server', '--db=memory://', `--port=${PORT.db}`, '--max-connections=8'], env, log)
    await waitFor('PGlite', () => portOpen(PORT.db), 90)
  }
  const node = process.execPath
  await must(node, ['node_modules/prisma/build/index.js', 'generate'], env)
  await must(node, ['node_modules/prisma/build/index.js', 'db', 'push', '--force-reset', '--skip-generate'], env)
  await must(node, ['--import', 'tsx', 'prisma/seed.ts'], { ...env, SEED_ADMIN_PASSWORD: randomBytes(18).toString('base64url') })

  if (!process.argv.includes('--no-build')) {
    step('Сборка сайта')
    await must(node, ['node_modules/next/dist/bin/next', 'build'], env)
  }

  step('Тесты')
  start(node, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT.site)], env, fs.openSync(siteLog, 'w'))
  await waitFor('Сайт', () => fetch(`${env.TEST_SITE}/api/health`).then(r => r.ok, () => false), 30)
  const files = fs.readdirSync(import.meta.dirname).filter(f => f.endsWith('.test.mjs')).map(f => `tests/${f}`)
  const code = await run(node, ['--import', 'tsx', '--test', '--test-reporter=spec', ...files], env)
  if (code) console.log(`\n── Журнал сайта ──\n${fs.readFileSync(siteLog, 'utf8').slice(-8000)}`)
  return code
}

process.once('SIGINT', () => { stopAll(); process.exit(130) })
const code = await main().catch(error => { console.error(`\n✖ ${error.message}`); return 1 })
stopAll()
setTimeout(() => {
  if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }) } catch {}
  process.exit(code)
}, 500)
