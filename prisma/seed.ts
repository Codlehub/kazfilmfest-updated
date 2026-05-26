// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@kazfilmfest.kz' },
    update: {},
    create: {
      name: 'Администратор',
      email: 'admin@kazfilmfest.kz',
      password: adminPassword,
      role: 'ADMIN',
      city: 'Алматы',
    },
  })

  // Festivals
  const eurasia = await prisma.festival.upsert({
    where: { slug: 'eurasia-iff' },
    update: {},
    create: {
      slug: 'eurasia-iff',
      name: 'Евразия IFF',
      nameKz: 'Еуразия ХКФ',
      description: 'Флагманский международный кинофестиваль Казахстана. Авторское кино, культурная дипломатия, профессиональная аудитория из 40+ стран.',
      city: 'Алматы',
      lat: 43.2220,
      lng: 76.8512,
      month: 9,
      startDate: new Date('2025-09-15'),
      endDate: new Date('2025-09-22'),
      deadline: new Date('2025-07-01'),
      genre: ['Авторское', 'Международное', 'Документальное'],
      type: 'INTERNATIONAL',
      isOnline: true,
      isFeatured: true,
      website: 'https://eurasiaiff.kz',
    },
  })

  const almaty = await prisma.festival.upsert({
    where: { slug: 'almaty-film-festival' },
    update: {},
    create: {
      slug: 'almaty-film-festival',
      name: 'Almaty Film Festival',
      description: 'Городской фестиваль независимого кино. Площадки по всему городу, ночные показы, встречи с авторами.',
      city: 'Алматы',
      lat: 43.2551,
      lng: 76.9126,
      month: 11,
      startDate: new Date('2025-11-10'),
      endDate: new Date('2025-11-17'),
      deadline: new Date('2025-09-01'),
      genre: ['Независимое', 'Короткометражное', 'Анимация'],
      type: 'URBAN',
      isOnline: false,
      isFeatured: false,
    },
  })

  const astanaIff = await prisma.festival.upsert({
    where: { slug: 'astana-iff' },
    update: {},
    create: {
      slug: 'astana-iff',
      name: 'Astana IFF',
      nameKz: 'Астана ХКФ',
      description: 'Индустриальный фестиваль: питчинги, копродукционный рынок, встречи с продюсерами. Основной акцент — развитие казахстанской киноиндустрии.',
      city: 'Астана',
      lat: 51.1801,
      lng: 71.4460,
      month: 10,
      startDate: new Date('2025-10-05'),
      endDate: new Date('2025-10-12'),
      deadline: new Date('2025-08-01'),
      genre: ['Индустрия', 'Копродукция', 'Анимация'],
      type: 'INTERNATIONAL',
      isOnline: true,
      isFeatured: true,
    },
  })

  const ecoFilm = await prisma.festival.upsert({
    where: { slug: 'astana-eco-film' },
    update: {},
    create: {
      slug: 'astana-eco-film',
      name: 'Astana Eco Film',
      description: 'Экологический кинофестиваль. Фильмы об изменении климата, исчезновении Арала, биоразнообразии Казахстана и устойчивом развитии.',
      city: 'Астана',
      lat: 51.1282,
      lng: 71.4305,
      month: 6,
      startDate: new Date('2025-06-05'),
      endDate: new Date('2025-06-10'),
      deadline: new Date('2025-04-01'),
      genre: ['Экология', 'Документальное', 'Научпоп'],
      type: 'ECOLOGICAL',
      isOnline: true,
      isFeatured: false,
    },
  })

  const turan = await prisma.festival.upsert({
    where: { slug: 'turan-film-festival' },
    update: {},
    create: {
      slug: 'turan-film-festival',
      name: 'Turan Film Festival',
      description: 'Молодёжный фестиваль для начинающих авторов. Первый шаг к профессиональному кино — без опыта, без бюджета, с большой идеей.',
      city: 'Шымкент',
      lat: 42.3417,
      lng: 69.5901,
      month: 5,
      startDate: new Date('2025-05-20'),
      endDate: new Date('2025-05-25'),
      deadline: new Date('2025-03-15'),
      genre: ['Молодёжное', 'Студенческое', 'Дебют'],
      type: 'YOUTH',
      isOnline: false,
      isFeatured: false,
    },
  })

  // Films
  const films = [
    {
      title: 'Тюльпан',
      director: 'Сергей Дворцевой',
      year: 2008,
      duration: 100,
      genre: ['Драма'],
      country: ['Казахстан', 'Германия', 'Польша', 'Швейцария', 'Россия'],
      synopsis: 'Молодой моряк возвращается в казахстанскую степь и пытается жениться на единственной девушке в округе.',
      awards: ['Приз "Особый взгляд" Каннского МКФ 2008'],
      isKazakh: true,
    },
    {
      title: 'Айка',
      director: 'Сергей Дворцевой',
      year: 2018,
      duration: 95,
      genre: ['Драма'],
      country: ['Казахстан', 'Германия', 'Франция', 'Китай', 'Польша'],
      synopsis: 'Молодая киргизка бросает новорождённого ребёнка в московском роддоме и пытается выжить в мегаполисе.',
      awards: ['Лучшая женская роль Каннского МКФ 2018'],
      isKazakh: true,
    },
    {
      title: 'Игла',
      director: 'Рашид Нугманов',
      year: 1988,
      duration: 82,
      genre: ['Триллер', 'Молодёжное'],
      country: ['СССР', 'Казахстан'],
      synopsis: 'Культовый фильм советского кино. Молодой человек приезжает в Алма-Ату и сталкивается с наркоторговцами.',
      awards: ['Культовый статус', 'Премия Берлинале'],
      isKazakh: true,
    },
    {
      title: 'Кочевник',
      director: 'Иван Пассер, Сергей Бодров',
      year: 2005,
      duration: 132,
      genre: ['Исторический', 'Эпос'],
      country: ['Казахстан', 'США'],
      synopsis: 'Историческая эпопея об объединении казахских жузов и борьбе с джунгарским нашествием.',
      awards: ['Национальная премия Казахстана'],
      isKazakh: true,
    },
  ]

  for (const filmData of films) {
    await prisma.film.upsert({
      where: { id: filmData.title },
      update: {},
      create: { id: filmData.title, ...filmData },
    }).catch(() =>
      prisma.film.create({ data: filmData })
    )
  }

  // Archive entries
  const archive = [
    { festivalId: eurasia.id, year: 2023, winner: 'Аида Касымалиева', film: 'Кентавр', director: 'Акан Сатаев', category: 'Лучший фильм' },
    { festivalId: eurasia.id, year: 2023, winner: 'Жанна Исабаева', film: 'Параллельные миры', director: 'Жанна Исабаева', category: 'Лучший режиссёр' },
    { festivalId: eurasia.id, year: 2022, winner: 'Адильхан Ержанов', film: 'Штурм', director: 'Адильхан Ержанов', category: 'Лучший фильм' },
    { festivalId: astanaIff.id, year: 2023, winner: 'Асель Нуркенова', film: 'Степь зовёт', director: 'Асель Нуркенова', category: 'Лучший дебют' },
  ]

  for (const entry of archive) {
    await prisma.archiveEntry.create({ data: entry }).catch(() => {})
  }

  // Industry events
  await prisma.industryEvent.createMany({
    data: [
      {
        type: 'Питчинг',
        title: 'Казахстанский питчинг 2025',
        description: 'Конкурс кинопроектов с призовым фондом 50M тенге',
        date: new Date('2025-10-07'),
        location: 'Астана, EXPO',
        isOnline: true,
      },
      {
        type: 'Мастер-класс',
        title: 'Мастер-класс: Документальное кино',
        description: 'Специальный гость — режиссёр Сергей Дворцевой',
        date: new Date('2025-09-17'),
        location: 'Алматы, Арт-центр',
        isOnline: false,
      },
      {
        type: 'Воркшоп',
        title: 'Сценарный воркшоп',
        description: '5-дневный интенсив по написанию сценария',
        date: new Date('2025-08-11'),
        location: 'Алматы',
        isOnline: false,
      },
    ],
    skipDuplicates: true,
  })

  console.log('✅ Database seeded successfully!')
  console.log(`  Admin: admin@kazfilmfest.kz / admin123`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
