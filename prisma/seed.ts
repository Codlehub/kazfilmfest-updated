// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'

const prisma = new PrismaClient()

const ADMIN_EMAIL = 'admin@kazfilmfest.kz'

async function main() {
  console.log('🌱 Seeding database...')

  // ── Users ──
  // Паролей по умолчанию нет: репозиторий публичный. Пароль админа берётся из
  // SEED_ADMIN_PASSWORD, без него генерируется случайный и печатается один раз.
  // В демо-аккаунты можно войти, только если задан SEED_DEMO_PASSWORD
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString('base64url')
  const demoPassword = process.env.SEED_DEMO_PASSWORD || randomBytes(24).toString('base64url')
  const adminPwd = await bcrypt.hash(adminPassword, 12)
  const userPwd  = await bcrypt.hash(demoPassword, 10)

  const adminExisted = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL }, select: { id: true } })

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: 'ADMIN', ...(process.env.SEED_ADMIN_PASSWORD && { password: adminPwd }) },
    create: { name: 'Администратор', email: ADMIN_EMAIL, password: adminPwd, role: 'ADMIN', city: 'Астана', bio: 'Главный администратор платформы KazFilmFest' },
  })

  const testUser = await prisma.user.upsert({
    where: { email: 'user@kazfilmfest.kz' },
    update: { password: userPwd },
    create: { name: 'Айгерим Сейткали', email: 'user@kazfilmfest.kz', password: userPwd, role: 'USER', city: 'Алматы', bio: 'Кинолюбитель и начинающий режиссёр' },
  })

  const director = await prisma.user.upsert({
    where: { email: 'director@kazfilmfest.kz' },
    update: { password: userPwd },
    create: { name: 'Асель Нуркенова', email: 'director@kazfilmfest.kz', password: userPwd, role: 'USER', city: 'Алматы', bio: 'Режиссёр документального кино. Фильмы об экологии и идентичности.' },
  })
  
  const eurasia = await prisma.festival.upsert({
    where: { slug: 'eurasia-iff' },
    update: {},
    create: {
      slug: 'eurasia-iff', name: 'Евразия IFF', nameKz: 'Еуразия ХКФ',
      description: 'Флагманский международный кинофестиваль Казахстана. Авторское кино, культурная дипломатия, профессиональная аудитория из 40+ стран. Основан в 1998 году. Конкурсная программа, параллельные секции, ретроспективы и питчинги.',
      city: 'Алматы', lat: 43.2220, lng: 76.8512, month: 9,
      startDate: new Date('2025-09-15'), endDate: new Date('2025-09-22'), deadline: new Date('2025-07-01'),
      genre: ['Авторское', 'Международное', 'Документальное'],
      type: 'INTERNATIONAL', isOnline: true, isFeatured: true, website: 'https://eurasiaiff.kz',
      coverImage: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&auto=format&fit=crop',
    },
  })

  const astanaIff = await prisma.festival.upsert({
    where: { slug: 'astana-iff' },
    update: {},
    create: {
      slug: 'astana-iff', name: 'Astana IFF', nameKz: 'Астана ХКФ',
      description: 'Индустриальный фестиваль: питчинги, копродукционный рынок, встречи с продюсерами. Основной акцент — развитие казахстанской киноиндустрии и международное сотрудничество.',
      city: 'Астана', lat: 51.1801, lng: 71.4460, month: 10,
      startDate: new Date('2025-10-05'), endDate: new Date('2025-10-12'), deadline: new Date('2025-08-01'),
      genre: ['Индустрия', 'Копродукция', 'Анимация'],
      type: 'INTERNATIONAL', isOnline: true, isFeatured: true,
      coverImage: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop',
    },
  })

  const ecoFilm = await prisma.festival.upsert({
    where: { slug: 'astana-eco-film' },
    update: {},
    create: {
      slug: 'astana-eco-film', name: 'Astana Eco Film',
      description: 'Экологический кинофестиваль. Фильмы об изменении климата, исчезновении Арала, биоразнообразии Казахстана и устойчивом развитии.',
      city: 'Астана', lat: 51.1282, lng: 71.4305, month: 6,
      startDate: new Date('2025-06-05'), endDate: new Date('2025-06-10'), deadline: new Date('2025-04-01'),
      genre: ['Документальное', 'Природа', 'Экология'],
      type: 'ECOLOGICAL', isOnline: false, isFeatured: true,
      coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop',
    },
  })

  const turan = await prisma.festival.upsert({
    where: { slug: 'turan-film-festival' },
    update: {},
    create: {
      slug: 'turan-film-festival', name: 'Turan Film Festival', nameKz: 'Тұран кинофестивалі',
      description: 'Фестиваль тюркского мира: кино Казахстана, Узбекистана, Азербайджана, Турции и других стран. Уникальная культурная программа.',
      city: 'Алматы', lat: 43.2566, lng: 76.9286, month: 5,
      startDate: new Date('2025-05-20'), endDate: new Date('2025-05-26'), deadline: new Date('2025-03-01'),
      genre: ['Тюркское', 'Историческое', 'Документальное'],
      type: 'INTERNATIONAL', isOnline: false, isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=800&auto=format&fit=crop',
    },
  })

  const almatyFF = await prisma.festival.upsert({
    where: { slug: 'almaty-film-festival' },
    update: {},
    create: {
      slug: 'almaty-film-festival', name: 'Almaty Film Festival',
      description: 'Городской фестиваль независимого кино. Площадки по всему городу, ночные показы, встречи с авторами. Акцент на молодёжном кино.',
      city: 'Алматы', lat: 43.2551, lng: 76.9126, month: 11,
      startDate: new Date('2025-11-10'), endDate: new Date('2025-11-17'), deadline: new Date('2025-09-01'),
      genre: ['Независимое', 'Короткометражное', 'Анимация'],
      type: 'URBAN', isOnline: false, isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?w=800&auto=format&fit=crop',
    },
  })

  const film1 = await prisma.film.upsert({
    where: { id: 'film-balkhash' },
    update: {},
    create: {
      id: 'film-balkhash', title: 'Балхаш', titleKz: 'Балқаш',
      director: 'Асель Нуркенова', year: 2024, duration: 94,
      genre: ['Документальное', 'Экология'], country: ['Казахстан'],
      synopsis: 'Документальный фильм об усыхании озера Балхаш и судьбах рыбаков, чьи жизни неразрывно связаны с его водами. Поэтическое кино о памяти, утрате и надежде.',
      poster: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&auto=format&fit=crop',
      trailer: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      awards: ['Лучший документальный фильм — Astana Eco Film 2024', 'Приз зрительских симпатий — Turan FF 2024'],
      isKazakh: true,
    },
  })

  const film2 = await prisma.film.upsert({
    where: { id: 'film-steppe' },
    update: {},
    create: {
      id: 'film-steppe', title: 'Степь зовёт', titleKz: 'Дала шақырады',
      director: 'Бауыржан Шакенов', year: 2024, duration: 118,
      genre: ['Драма', 'Исторический'], country: ['Казахстан'],
      synopsis: 'Эпическая история о семье кочевников, сохраняющей традиции в современном мире. Фильм снят на трёх языках — казахском, русском и английском.',
      poster: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=400&auto=format&fit=crop',
      awards: ['Гран-при — Turan Film Festival 2024', 'Лучший сценарий — Евразия IFF 2024'],
      isKazakh: true,
    },
  })

  const film3 = await prisma.film.upsert({
    where: { id: 'film-almaty-lights' },
    update: {},
    create: {
      id: 'film-almaty-lights', title: 'Огни Алматы',
      director: 'Дина Смаилова', year: 2023, duration: 87,
      genre: ['Короткометражное', 'Городское'], country: ['Казахстан'],
      synopsis: 'Истории пяти ночных путников, чьи судьбы пересекаются в одну ночь в современном Алматы. Урбанистическая поэзия в кадре.',
      poster: 'https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?w=400&auto=format&fit=crop',
      awards: ['Лучший дебют — Almaty Film Festival 2023'],
      isKazakh: true,
    },
  })

  const film4 = await prisma.film.upsert({
    where: { id: 'film-nomad-son' },
    update: {},
    create: {
      id: 'film-nomad-son', title: 'Son of the Nomad',
      director: 'Yermek Tursunov', year: 2023, duration: 102,
      genre: ['Драма'], country: ['Казахстан', 'Франция'],
      synopsis: 'A young Kazakh filmmaker returns to his homeland after years abroad and must reconcile his two worlds. Premiered at Cannes Directors Fortnight.',
      poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&auto=format&fit=crop',
      awards: ['Каннский МКФ — Двухнедельник режиссёров 2023'],
      isKazakh: true,
    },
  })

  const film5 = await prisma.film.upsert({
    where: { id: 'film-silk-road' },
    update: {},
    create: {
      id: 'film-silk-road', title: 'The Silk Road Chronicles',
      director: 'Zhang Wei', year: 2024, duration: 132,
      genre: ['Исторический', 'Приключения'], country: ['Китай', 'Казахстан'],
      synopsis: 'An epic co-production following three generations of a merchant family along the ancient Silk Road. Shot across Kazakhstan, Uzbekistan and China.',
      poster: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop',
      awards: ['Лучший совместный фильм — Astana IFF 2024'],
      isKazakh: false,
    },
  })

  await Promise.all([
    prisma.festivalFilm.upsert({ where: { id: 'ff-1' }, update: {}, create: { id: 'ff-1', festivalId: ecoFilm.id, filmId: film1.id, year: 2024, isWinner: true, award: 'Лучший документальный', section: 'Конкурс' } }),
    prisma.festivalFilm.upsert({ where: { id: 'ff-2' }, update: {}, create: { id: 'ff-2', festivalId: turan.id, filmId: film2.id, year: 2024, isWinner: true, award: 'Гран-при', section: 'Основной конкурс' } }),
    prisma.festivalFilm.upsert({ where: { id: 'ff-3' }, update: {}, create: { id: 'ff-3', festivalId: eurasia.id, filmId: film4.id, year: 2024, isWinner: false, section: 'Международный конкурс' } }),
    prisma.festivalFilm.upsert({ where: { id: 'ff-4' }, update: {}, create: { id: 'ff-4', festivalId: astanaIff.id, filmId: film5.id, year: 2024, isWinner: true, award: 'Лучший копродукционный', section: 'Коллаборации' } }),
    prisma.festivalFilm.upsert({ where: { id: 'ff-5' }, update: {}, create: { id: 'ff-5', festivalId: almatyFF.id, filmId: film3.id, year: 2023, isWinner: true, award: 'Лучший дебют', section: 'Местное кино' } }),
  ])

  const archiveData = [
    // 2024
    { festivalId: eurasia.id, year: 2024, winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов', category: 'Гран-при' },
    { festivalId: eurasia.id, year: 2024, winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова', category: 'Лучший документальный' },
    { festivalId: astanaIff.id, year: 2024, winner: 'Zhang Wei', film: 'The Silk Road Chronicles', director: 'Zhang Wei', category: 'Лучший копродукционный' },
    { festivalId: ecoFilm.id, year: 2024, winner: 'Асель Нуркенова', film: 'Балхаш', director: 'Асель Нуркенова', category: 'Лучший экологический фильм' },
    { festivalId: turan.id, year: 2024, winner: 'Бауыржан Шакенов', film: 'Степь зовёт', director: 'Бауыржан Шакенов', category: 'Гран-при Тюркского мира' },
    { festivalId: almatyFF.id, year: 2023, winner: 'Дина Смаилова', film: 'Огни Алматы', director: 'Дина Смаилова', category: 'Лучший дебют' },
    // 2023
    { festivalId: eurasia.id, year: 2023, winner: 'Yermek Tursunov', film: 'Son of the Nomad', director: 'Yermek Tursunov', category: 'Гран-при' },
    { festivalId: eurasia.id, year: 2023, winner: 'Адиль Ахметов', film: 'Кочевник XXI', director: 'Адиль Ахметов', category: 'Лучший казахский фильм' },
    { festivalId: astanaIff.id, year: 2023, winner: 'Сабира Тасова', film: 'Прощай, Аральское море', director: 'Сабира Тасова', category: 'Лучший дебют' },
    { festivalId: ecoFilm.id, year: 2023, winner: 'Максат Алибеков', film: 'Последние пастбища', director: 'Максат Алибеков', category: 'Гран-при' },
    // 2022
    { festivalId: eurasia.id, year: 2022, winner: 'Рустем Абенов', film: 'Алатау', director: 'Рустем Абенов', category: 'Гран-при' },
    { festivalId: eurasia.id, year: 2022, winner: 'Назгуль Сарикова', film: 'Женщины степей', director: 'Назгуль Сарикова', category: 'Лучшая режиссура' },
    { festivalId: astanaIff.id, year: 2022, winner: 'Тимур Бекмамбетов', film: 'Nomad Digital', director: 'Тимур Бекмамбетов', category: 'Инновационный фильм' },
    // 2021
    { festivalId: eurasia.id, year: 2021, winner: 'Дарежан Омирбаев', film: 'Шахматист', director: 'Дарежан Омирбаев', category: 'Гран-при' },
    { festivalId: ecoFilm.id, year: 2021, winner: 'Алия Нурова', film: 'Вода в пустыне', director: 'Алия Нурова', category: 'Гран-при' },
  ]

  for (const entry of archiveData) {
    await prisma.archiveEntry.create({ data: entry }).catch(() => {})
  }

  const industryEvents = [
    { type: 'Питчинг', title: 'Казахстанский питчинг 2025 — документальное кино', description: 'Конкурс проектов документальных фильмов. Призовой фонд 15 миллионов тенге. Принимаются проекты в стадии разработки и съёмок.', date: new Date('2025-06-20'), location: 'Алматы, Кинопарк', isOnline: false, link: '/apply?type=CREATOR' },
    { type: 'Воркшоп', title: 'Мастер-класс: Монтаж документального кино', description: 'Трёхдневный интенсив с ведущим монтажёром Средней Азии. Практические занятия на реальных материалах участников.', date: new Date('2025-07-05'), location: 'Астана, Назарбаев Университет', isOnline: true, link: '/apply?type=AUDIENCE' },
    { type: 'Питчинг', title: 'Central Asia Co-Production Market', description: 'Международный рынок копродукции для казахстанских и зарубежных продюсеров. 20 отобранных проектов, 50+ продюсеров из 15 стран.', date: new Date('2025-10-07'), location: 'Астана, в рамках Astana IFF', isOnline: false, link: '/apply?type=CREATOR' },
    { type: 'Мастер-класс', title: 'Скрипт-лаб: Написание сценария для фестивалей', description: 'Интенсивная пятидневная программа для сценаристов. Разбор структуры, персонажей и диалогов с опытными консультантами.', date: new Date('2025-08-15'), location: 'Алматы, Дом кино', isOnline: false, link: '/apply?type=CREATOR' },
    { type: 'Воркшоп', title: 'DCP & Sound Design для независимых', description: 'Технический воркшоп по подготовке фильма к фестивальному прокату. DCP-упаковка, субтитры, звуковая обработка.', date: new Date('2025-09-03'), location: 'Онлайн (Zoom)', isOnline: true },
    { type: 'Копродукция', title: 'Eurasia Producers Summit', description: 'Ежегодная встреча продюсеров в рамках Евразия IFF. Питч-сессии, нетворкинг, презентация новых проектов.', date: new Date('2025-09-17'), location: 'Алматы, в рамках Евразия IFF', isOnline: false, link: '/apply?type=CREATOR' },
  ]

  for (const event of industryEvents) {
    await prisma.industryEvent.create({ data: event }).catch(() => {})
  }

  const scheduleItems = [
    { festivalId: eurasia.id, date: new Date('2025-09-15T18:00:00'), time: '18:00', title: 'Торжественная церемония открытия', description: 'Красная дорожка, приветственные слова, показ фильма-открытия', venue: 'Кинотеатр Арман', type: 'Церемония' },
    { festivalId: eurasia.id, date: new Date('2025-09-16T10:00:00'), time: '10:00', title: 'Конкурсный показ: Балканская волна', venue: 'Кинотеатр Цезарь', type: 'Показ' },
    { festivalId: eurasia.id, date: new Date('2025-09-16T14:00:00'), time: '14:00', title: 'Мастер-класс: Кино и идентичность', description: 'Встреча с режиссёрами из 5 стран', venue: 'Алматы Арена — Конференц-зал', type: 'Мастер-класс' },
    { festivalId: eurasia.id, date: new Date('2025-09-22T19:00:00'), time: '19:00', title: 'Церемония закрытия и вручение наград', venue: 'Кинотеатр Арман', type: 'Церемония' },
    { festivalId: ecoFilm.id, date: new Date('2025-06-05T17:00:00'), time: '17:00', title: 'Открытие: показ «Балхаш»', venue: 'Ботанический сад, Астана', type: 'Показ' },
    { festivalId: ecoFilm.id, date: new Date('2025-06-07T11:00:00'), time: '11:00', title: 'Дискуссия: Кино как инструмент экоактивизма', venue: 'Национальный музей', type: 'Дискуссия' },
  ]

  for (const item of scheduleItems) {
    await prisma.scheduleItem.create({ data: item }).catch(() => {})
  }

  const juryData = [
    { festivalId: eurasia.id, name: 'Сергей Дворцевой', role: 'Председатель жюри', country: 'Казахстан/Франция', bio: 'Автор фильмов «Тюльпан», «Айка». Лауреат Каннского МКФ.' },
    { festivalId: eurasia.id, name: 'Агнешка Холланд', role: 'Член жюри', country: 'Польша', bio: 'Легенда европейского авторского кино.' },
    { festivalId: eurasia.id, name: 'Ким Сук-Ён', role: 'Член жюри', country: 'Южная Корея', bio: 'Продюсер, куратор BIFF.' },
  ]

  for (const jury of juryData) {
    await prisma.juryMember.create({ data: jury }).catch(() => {})
  }

  await prisma.creatorProfile.upsert({
    where: { userId: director.id },
    update: {},
    create: {
      userId: director.id, speciality: 'Документальная режиссура', level: 'Профессионал',
      needs: ['Финансирование', 'Копродукция', 'Дистрибуция'],
      portfolio: 'https://vimeo.com/asel-nurkenova',
      lookingFor: 'Ищу европейского копродюсера для нового документального проекта об Арале',
    },
  })

  const notifData = [
    { userId: testUser.id, type: 'NEW_FESTIVAL' as const, title: 'Открыт приём заявок — Евразия IFF 2025', message: 'Дедлайн для режиссёров — 1 июля 2025. Фестиваль принимает работы из 40+ стран.', link: '/festivals/eurasia-iff' },
    { userId: testUser.id, type: 'DEADLINE' as const, title: 'Дедлайн через 2 недели', message: 'Astana Eco Film — срок подачи заявок 1 апреля. Не упустите возможность!', link: '/apply' },
    { userId: testUser.id, type: 'SYSTEM' as const, title: 'Добро пожаловать на KazFilmFest!', message: 'Ваш профиль создан. Заполните информацию о себе и начните подавать заявки.' },
  ]
  for (const n of notifData) {
    await prisma.notification.create({ data: n }).catch(() => {})
  }

  console.log('✅ Seed complete!')
  if (process.env.SEED_ADMIN_PASSWORD) {
    console.log(`   Admin: ${ADMIN_EMAIL} / пароль из SEED_ADMIN_PASSWORD`)
  } else if (!adminExisted) {
    console.log(`   Admin: ${ADMIN_EMAIL} / ${adminPassword}  ← сохраните, больше его не покажем`)
  } else {
    console.log(`   Admin: ${ADMIN_EMAIL} уже был, пароль не менялся (сменить: npm run admin:password)`)
  }
}

main().catch(console.error).finally(() => prisma.$disconnect())
