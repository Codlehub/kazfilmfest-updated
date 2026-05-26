# 🎬 KazFilmFest Hub

Единая платформа кинофестивалей Казахстана — Next.js 15 + PostgreSQL + Claude AI.

## Стек

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **База данных**: PostgreSQL + Prisma ORM
- **Аутентификация**: NextAuth.js (email/password)
- **AI**: Claude API (Anthropic) — чат-бот + AI-подбор + генерация питч-листов
- **Билеты**: QR-коды через `qrcode` библиотеку
- **Деплой**: Vercel (рекомендуется) или любой Node.js хостинг

---

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
cd kazfilmfest
npm install
```

### 2. Настройка переменных окружения

```bash
cp .env.example .env
```

Заполните `.env`:

```env
# PostgreSQL строка подключения
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/kazfilmfest?schema=public"

# NextAuth — любой случайный секрет (можно сгенерировать: openssl rand -base64 32)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-here"

# Claude API ключ (получить на console.anthropic.com)
ANTHROPIC_API_KEY="sk-ant-..."
```

### 3. Инициализация базы данных

```bash
# Создать таблицы
npx prisma db push

# Заполнить тестовыми данными (фестивали, фильмы, события)
npx prisma db seed
```

После seed будет создан аккаунт администратора:
- Email: `admin@kazfilmfest.kz`
- Пароль: `admin123`

### 4. Запуск в режиме разработки

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000)

---

## 📦 Структура проекта

```
kazfilmfest/
├── prisma/
│   ├── schema.prisma     # Схема БД (все модели)
│   └── seed.ts           # Тестовые данные
├── src/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   │   ├── applications/  # CRUD заявок
│   │   │   ├── auth/          # NextAuth + регистрация
│   │   │   ├── chat/          # Claude AI endpoint
│   │   │   ├── favorites/     # Избранное
│   │   │   ├── ratings/       # Рейтинги фильмов
│   │   │   └── tickets/       # Билеты с QR
│   │   ├── apply/        # Страница заявок
│   │   ├── archive/      # Архив победителей
│   │   ├── auth/         # Login/Register
│   │   ├── creators/     # Профили авторов
│   │   ├── festivals/    # Список + детали фестиваля
│   │   ├── films/        # Фильмы с рейтингами
│   │   ├── industry/     # Питчинги, воркшопы
│   │   ├── map/          # Карта Казахстана
│   │   ├── news/         # Новости
│   │   ├── online/       # Онлайн-трансляции
│   │   ├── profile/      # Личный кабинет
│   │   ├── search/       # AI-поиск
│   │   ├── sponsors/     # Спонсорам
│   │   └── tickets/      # Покупка билетов
│   ├── components/
│   │   ├── chat/         # ChatBot виджет
│   │   ├── festivals/    # FestivalCard, Map, Countdown
│   │   └── layout/       # Header, Footer
│   └── lib/
│       ├── auth.ts       # NextAuth config
│       ├── prisma.ts     # Prisma singleton
│       └── utils.ts      # Утилиты
```

---

## 🗄 База данных

### Основные модели

| Модель | Описание |
|--------|----------|
| `User` | Пользователи (USER, PRESS, ORGANIZER, ADMIN) |
| `Festival` | Фестивали с геолокацией |
| `Application` | Заявки на участие |
| `Ticket` | Билеты с QR-кодами |
| `Film` | Фильмы |
| `Rating` | Оценки фильмов |
| `Favorite` | Избранные фестивали |
| `Notification` | Push-уведомления |
| `CreatorProfile` | Профили авторов |
| `ArchiveEntry` | Архив победителей |
| `IndustryEvent` | Питчинги, воркшопы |

### Добавление данных через Prisma Studio

```bash
npx prisma studio
```

Откроется GUI на [http://localhost:5555](http://localhost:5555)

---

## 🤖 AI-функции

Все AI-запросы идут через `/api/chat`. Системный промпт в `src/app/api/chat/route.ts`.

### Как кастомизировать AI

Откройте `src/app/api/chat/route.ts` и измените `SYSTEM_PROMPT`:

```typescript
const SYSTEM_PROMPT = `Ты — AI-ассистент платформы KazFilmFest...
// Добавьте свои знания, инструкции, tone of voice
`
```

### AI-фичи на платформе

- **ChatBot** — плавающий виджет на всех страницах
- **AI-подбор фестиваля** — на странице `/apply`, кнопка «Сгенерировать питч»
- **Умный поиск** — страница `/search`, запросы на естественном языке

---

## 🚢 Деплой

### Vercel (рекомендуется)

```bash
npm install -g vercel
vercel
```

В Vercel Dashboard добавьте Environment Variables:
- `DATABASE_URL` — строка PostgreSQL (Supabase / Neon / Railway)
- `NEXTAUTH_SECRET` — случайная строка
- `NEXTAUTH_URL` — https://yourdomain.vercel.app
- `ANTHROPIC_API_KEY` — ваш ключ

После деплоя:
```bash
npx prisma db push
npx prisma db seed
```

### PostgreSQL в облаке (варианты)

| Сервис | Бесплатный план | Ссылка |
|--------|----------------|--------|
| **Supabase** | 500 MB | supabase.com |
| **Neon** | 512 MB | neon.tech |
| **Railway** | $5/месяц | railway.app |

### Самостоятельный VPS (Ubuntu)

```bash
# Установка
git clone ... && cd kazfilmfest
npm install
cp .env.example .env
# Заполните .env

# Build и запуск
npm run build
npm start

# Или через PM2
npm install -g pm2
pm2 start npm --name "kazfilmfest" -- start
pm2 startup && pm2 save
```

---

## 🔧 Команды

```bash
npm run dev          # Разработка (localhost:3000)
npm run build        # Production сборка
npm run start        # Production запуск
npm run db:push      # Обновить схему БД без миграции
npm run db:migrate   # Создать и применить миграцию
npm run db:studio    # GUI для базы данных
npm run db:seed      # Заполнить тестовыми данными
npm run lint         # Проверка кода
```

---

## 📋 Чеклист перед запуском

- [ ] Настроен `DATABASE_URL` в `.env`
- [ ] Настроен `ANTHROPIC_API_KEY` в `.env`
- [ ] Выполнен `npx prisma db push`
- [ ] Выполнен `npx prisma db seed`
- [ ] Проверена работа ChatBot (нажмите кнопку в правом углу)
- [ ] Проверена регистрация и вход
- [ ] Проверена подача заявки

---

## 📞 Поддержка

По вопросам интеграции и настройки:
- Email: admin@kazfilmfest.kz
- Prisma Docs: https://www.prisma.io/docs
- NextAuth Docs: https://next-auth.js.org
- Anthropic Docs: https://docs.anthropic.com
