'use client'
// src/app/team/TeamClient.tsx
import { Github, Linkedin, Mail } from 'lucide-react'
import { useLang } from '@/lib/i18n'

export function TeamClient() {
  const { t } = useLang()

  const TEAM = [
    {
      name: 'Torejan Nurmaganbet',
      role: t('teamRoleFullstack'),
      bio: t('teamBio1'),
      avatar: '🎬',
      color: 'bg-brand-100 text-brand-700',
      links: { github: '#', linkedin: '#', email: 'torejannurmaganbet@gmail.com' },
    },
    {
      name: 'Nurtay Baimagambetov',
      role: t('teamRoleFrontend'),
      bio: t('teamBio2'),
      avatar: '💻',
      color: 'bg-blue-100 text-blue-700',
      links: { github: '#', linkedin: '#', email: 'daniyar@kazfilmfest.kz' },
    },
    {
      name: 'Aziz Ernatov',
      role: t('teamRoleDesigner'),
      bio: t('teamBio3'),
      avatar: '🎨',
      color: 'bg-violet-100 text-violet-700',
      links: { github: '#', linkedin: '#', email: 'malika@kazfilmfest.kz' },
    },
  ]

  const STACK = [
    { name: 'Next.js 15',          desc: t('teamStackNextjs') },
    { name: 'TypeScript',          desc: t('teamStackTs') },
    { name: 'Prisma + PostgreSQL', desc: t('teamStackPrisma') },
    { name: 'NextAuth.js',         desc: t('teamStackAuth') },
    { name: 'Tailwind CSS',        desc: t('teamStackTailwind') },
    { name: 'Claude AI',           desc: t('teamStackClaude') },
    { name: 'Vercel',              desc: t('teamStackVercel') },
    { name: 'bcrypt',              desc: t('teamStackBcrypt') },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-sm font-semibold mb-4">
          🎓 {t('teamDiplomaBadge')}
        </div>
        <h1 className="font-display text-4xl font-bold mb-4">{t('teamPageTitle')}</h1>
        <p className="text-[var(--muted)] max-w-2xl mx-auto leading-relaxed">
          {t('teamPageDesc')}
        </p>
      </div>

      {/* About the project */}
      <div className="card p-6 mb-10 bg-gradient-to-br from-brand-50 to-orange-50 dark:from-[#1F100A] dark:to-[#1A1209] border-brand-200">
        <h2 className="font-display text-2xl font-bold mb-3">{t('teamGoalTitle')}</h2>
        <p className="text-[var(--muted)] leading-relaxed mb-4">
          {t('teamGoalDesc')}
        </p>
        <div className="flex flex-wrap gap-2">
          {['Next.js 15', 'TypeScript', 'PostgreSQL', 'Claude AI', 'Tailwind CSS', 'Vercel'].map(tech => (
            <span key={tech} className="badge bg-white border border-brand-200 text-brand-700">{tech}</span>
          ))}
        </div>
      </div>

      {/* Team */}
      <h2 className="font-display text-2xl font-bold mb-6">{t('teamSectionTitle')}</h2>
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
                <Github size={14}/>
              </a>
              <a href={member.links.linkedin} className="p-1.5 rounded-lg hover:bg-surface text-[var(--muted)] hover:text-dark transition-colors">
                <Linkedin size={14}/>
              </a>
              <a href={`mailto:${member.links.email}`} className="p-1.5 rounded-lg hover:bg-surface text-[var(--muted)] hover:text-dark transition-colors">
                <Mail size={14}/>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <h2 className="font-display text-2xl font-bold mb-6">{t('teamStackTitle')}</h2>
      <div className="grid sm:grid-cols-2 gap-3 mb-10">
        {STACK.map((item) => (
          <div key={item.name} className="card p-4 flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0"/>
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
        <h3 className="font-display text-xl font-bold mb-2">{t('teamUniversityTitle')}</h3>
        <p className="text-white/60 text-sm">{t('teamUniversityDesc')}</p>
        <p className="text-white/40 text-xs mt-4">© 2025 KazFilmFest Team · {t('teamCountry')}</p>
      </div>
    </div>
  )
}
