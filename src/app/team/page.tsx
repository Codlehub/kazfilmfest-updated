// src/app/team/page.tsx
import { Github, Linkedin, Mail } from 'lucide-react'

export const metadata = { title: 'О команде — KazFilmFest' }

const TEAM = [
  {
    name: 'Айгерим Бекова',
    role: 'Project Lead / Full-Stack Developer',
    bio: 'Отвечает за архитектуру платформы, базу данных и серверную логику. Next.js, Prisma, PostgreSQL.',
    avatar: '🎬',
    color: 'bg-brand-100 text-brand-700',
    links: { github: '#', linkedin: '#', email: 'aigurim@kazfilmfest.kz' },
  },
  {
    name: 'Данияр Сейткали',
    role: 'Frontend Developer',
    bio: 'Разработал пользовательский интерфейс, компоненты и адаптивную вёрстку. React, Tailwind CSS.',
    avatar: '💻',
    color: 'bg-blue-100 text-blue-700',
    links: { github: '#', linkedin: '#', email: 'daniyar@kazfilmfest.kz' },
  },
  {
    name: 'Малика Омарова',
    role: 'UI/UX Designer',
    bio: 'Создала дизайн-систему, прототипы и визуальную концепцию платформы. Figma, Adobe Illustrator.',
    avatar: '🎨',
    color: 'bg-violet-100 text-violet-700',
    links: { github: '#', linkedin: '#', email: 'malika@kazfilmfest.kz' },
  },
  {
    name: 'Нурлан Ахметов',
    role: 'Content Manager / Researcher',
    bio: 'Собрал и структурировал информацию о фестивалях, фильмах и казахстанской киноиндустрии.',
    avatar: '📚',
    color: 'bg-emerald-100 text-emerald-700',
    links: { github: '#', linkedin: '#', email: 'nurlan@kazfilmfest.kz' },
  },
  {
    name: 'Зарина Касымова',
    role: 'Backend Developer / AI Integration',
    bio: 'Реализовала API-маршруты, AI-ассистента на базе Claude, систему авторизации.',
    avatar: '🤖',
    color: 'bg-amber-100 text-amber-700',
    links: { github: '#', linkedin: '#', email: 'zarina@kazfilmfest.kz' },
  },
  {
    name: 'Тимур Джаксыбеков',
    role: 'QA Engineer / DevOps',
    bio: 'Тестирование платформы, настройка деплоя на Vercel и CI/CD пайплайнов.',
    avatar: '🛡️',
    color: 'bg-red-100 text-red-700',
    links: { github: '#', linkedin: '#', email: 'timur@kazfilmfest.kz' },
  },
]

const STACK = [
  { name: 'Next.js 15', desc: 'React-фреймворк (App Router, Server Components)' },
  { name: 'TypeScript', desc: 'Типизированный JavaScript' },
  { name: 'Prisma + PostgreSQL', desc: 'ORM и реляционная база данных' },
  { name: 'NextAuth.js', desc: 'Аутентификация и управление сессиями' },
  { name: 'Tailwind CSS', desc: 'Утилитарный CSS-фреймворк' },
  { name: 'Claude AI', desc: 'AI-ассистент на базе Anthropic Claude Sonnet' },
  { name: 'Vercel', desc: 'Хостинг и автоматический деплой' },
  { name: 'bcrypt', desc: 'Хеширование паролей' },
]

export default function TeamPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-sm font-semibold mb-4">
          🎓 Учебный проект
        </div>
        <h1 className="font-display text-4xl font-bold mb-4">О проекте и команде</h1>
        <p className="text-[var(--muted)] max-w-2xl mx-auto leading-relaxed">
          KazFilmFest — платформа, созданная студентами для продвижения казахстанского кино
          и объединения аудитории вокруг кинофестивалей страны.
        </p>
      </div>

      {/* About the project */}
      <div className="card p-6 mb-10 bg-gradient-to-br from-brand-50 to-orange-50 border-brand-200">
        <h2 className="font-display text-2xl font-bold mb-3">Цель проекта</h2>
        <p className="text-[var(--muted)] leading-relaxed mb-4">
          Единая цифровая экосистема, где режиссёры подают заявки на фестивали, зрители покупают
          билеты и смотрят онлайн-трансляции, а индустрия находит партнёров и спонсоров.
          AI-ассистент помогает авторам подобрать фестиваль под их фильм и составить питч-лист.
        </p>
        <div className="flex flex-wrap gap-2">
          {['Next.js 15','TypeScript','PostgreSQL','Claude AI','Tailwind CSS','Vercel'].map(t => (
            <span key={t} className="badge bg-white border border-brand-200 text-brand-700">{t}</span>
          ))}
        </div>
      </div>

      {/* Team */}
      <h2 className="font-display text-2xl font-bold mb-6">Команда разработчиков</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {TEAM.map((member) => (
          <div key={member.name} className="card p-5 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${member.color}`}>
                {member.avatar}
              </div>
              <div>
                <h3 className="font-semibold text-sm">{member.name}</h3>
                <p className="text-xs text-brand-600 font-medium">{member.role}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed flex-1">{member.bio}</p>
            <div className="flex items-center gap-2 pt-1 border-t border-[var(--border)]">
              <a href={member.links.github} className="p-1.5 rounded-lg hover:bg-surface text-[var(--muted)] hover:text-dark transition-colors">
                <Github size={14} />
              </a>
              <a href={member.links.linkedin} className="p-1.5 rounded-lg hover:bg-surface text-[var(--muted)] hover:text-dark transition-colors">
                <Linkedin size={14} />
              </a>
              <a href={`mailto:${member.links.email}`} className="p-1.5 rounded-lg hover:bg-surface text-[var(--muted)] hover:text-dark transition-colors">
                <Mail size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <h2 className="font-display text-2xl font-bold mb-6">Технологический стек</h2>
      <div className="grid sm:grid-cols-2 gap-3 mb-10">
        {STACK.map((item) => (
          <div key={item.name} className="card p-4 flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
            <div>
              <span className="font-semibold text-sm">{item.name}</span>
              <p className="text-xs text-[var(--muted)] mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* University */}
      <div className="card p-6 text-center bg-dark text-white">
        <div className="text-4xl mb-3">🎓</div>
        <h3 className="font-display text-xl font-bold mb-2">Учебное заведение</h3>
        <p className="text-white/60 text-sm">
          Проект разработан в рамках учебной программы<br />
          по направлению «Информационные технологии»
        </p>
        <p className="text-white/40 text-xs mt-4">© 2025 KazFilmFest Team · Казахстан</p>
      </div>
    </div>
  )
}
