# 🎬 KazFilmFest Hub

Единая платформа кинофестивалей Казахстана — Next.js 15 + PostgreSQL + OpenAI.

## Стек

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **База данных**: PostgreSQL + Prisma ORM
- **Аутентификация**: NextAuth.js (email/password)
- **AI**: OpenAI API — чат-бот + AI-подбор + генерация питч-листов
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

# OpenAI API ключ (получить на platform.openai.com)
OPENAI_API_KEY="sk-..."

# Supabase Storage: файлы заявок, аватары, вложения в сообщениях
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="..."

# Пароль администратора для seed (не меньше 12 символов)
SEED_ADMIN_PASSWORD="..."
```

### 3. Инициализация базы данных

```bash
# Создать таблицы
npx prisma db push

# Заполнить тестовыми данными (фестивали, фильмы, события)
npx prisma db seed
```

После seed будет создан администратор `admin@kazfilmfest.kz` с паролем из `SEED_ADMIN_PASSWORD`. Если переменная не задана, seed сгенерирует случайный пароль и напечатает его один раз. Демо-аккаунты получают случайные пароли; чтобы входить в них локально, задайте `SEED_DEMO_PASSWORD`.

Сменить пароль любого пользователя прямо в базе:

```bash
NEW_PASSWORD='длинный-пароль' npm run admin:password -- admin@kazfilmfest.kz
```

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
- `OPENAI_API_KEY` — ваш ключ (в кабинете OpenAI поставьте месячный лимит расходов)
- `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — хранилище файлов

После деплоя:
```bash
npx prisma db push
SEED_ADMIN_PASSWORD='длинный-пароль' npx prisma db seed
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
npm run admin:password -- <email>   # Сменить пароль (новый пароль в NEW_PASSWORD)
npm run lint         # Проверка кода
npm test             # Автотесты
```

---

## 🧪 Автотесты

`npm test` поднимает пустую базу и заглушки хранилища и почты, собирает сайт, запускает его и проходит сценарии из `tests/`: вход и пароли, заявки и дедлайн, билеты и оплата, редактор фестивалей, доступ к файлам, страницы. Занимает около двух минут. Рабочие база, хранилище, почта и OpenAI не участвуют, ключи не нужны.

- На GitHub тесты идут на каждый PR и после слияния в `main` (`.github/workflows/tests.yml`, Postgres 17, как на Supabase).
- Локально Postgres ставить не нужно: его заменяет PGlite. Свою базу можно задать в `TEST_DATABASE_URL`, но только на этом компьютере: тесты её стирают.
- `npm test -- --no-build` пропускает сборку, если менялись только тесты.
- Папка `.next` после тестов собрана с адресом тестового хранилища. Перед `npm start` соберите сайт заново: `npm run build`.

---

## 🎬 Редактор фестивалей

Фестиваль создают на `/organizer/create`, всё остальное заполняют в редакторе `/organizer/festivals/<id>`: обложка, описание, даты, программа, жюри и фильмы. Ссылка «Редактировать» есть в админке на вкладке «Фестивали» и на странице самого фестиваля.

- Админ правит любой фестиваль, организатор — только созданный им. Отметку «главный» и данные фильмов из общего каталога меняет только админ.
- Картинки браузер уменьшает до 1600 px, сервер кладёт их в публичный бакет `applications`, папка `festivals/<id>/`.
- Фестиваль с заявками или билетами удалить нельзя.
- Страница `/schedule` показывает программу фестивалей, которые ещё не прошли. Время в программе — казахстанское, UTC+5.
- Заявки всех типов принимаются до дедлайна включительно, до 23:59 по времени Астаны. Если дедлайн не указан, приём идёт до конца фестиваля. Правило одно для сервера и страниц: `acceptsApplications` в `src/lib/utils.ts`. Чтобы продлить приём, поменяйте дедлайн в редакторе.
- Билеты продаются и после дедлайна заявок, до конца фестиваля.

---

## 📊 Аналитика

- **Посещаемость и скорость** собирают Vercel Web Analytics и Speed Insights: страницы, источники переходов, страны, устройства, Core Web Vitals. Без cookie и без хранения IP, поэтому баннер согласия не нужен. Данные появляются после включения Analytics и Speed Insights во вкладках проекта на Vercel. На бесплатном тарифе Hobby действуют месячные лимиты событий.
- **Продуктовые цифры** считаются из базы на вкладке «Статистика» админки: регистрации, заявки и брони по дням за 30 дней, воронка «регистрация → заявка → билет», заявки по статусам и типам, фестивали с наибольшим числом заявок, оплаченные билеты и выручка.

---

## ✉️ Письма

Сайт отправляет письма через любой SMTP-сервер:

- ссылка для восстановления пароля (действует 1 час, срабатывает один раз);
- бронь билета с номером для комментария к переводу;
- билет с QR-кодом после подтверждения оплаты;
- приём заявки и смена её статуса (если в настройках аккаунта включены уведомления о заявках).

Переменные окружения:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER="you@gmail.com"
SMTP_PASS="пароль приложения"
EMAIL_FROM="KazFilmFest <you@gmail.com>"
```

Варианты: Gmail с паролем приложения (до 500 писем в день, домен не нужен) или Resend, Mailgun, Yandex 360 со своим доменом. Пока `SMTP_HOST` не задан, сайт работает как раньше, а письма пропускаются с записью в лог.

---

## 🗂 Хранилище файлов

- Бакет `applications` публичный. В нём лежат постеры, QR для оплаты и аватары.
- Бакет `private-files` приватный. В нём лежат файлы заявок, вложения переписки и субтитры заявок. В базе хранятся ссылки вида `/api/files/...`: сервер проверяет права и перенаправляет на подписанную ссылку, которая живёт 4 часа. Заявку видят автор и админ, вложение — только участники переписки.
- Загрузка идёт без публичного ключа: `/api/uploads` выдаёт вошедшему пользователю подписанную ссылку в его папку, и браузер отправляет файл прямо в Supabase. Лимит — 50 МБ.

Создать приватный бакет в новом проекте Supabase:

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('private-files', 'private-files', false, 52428800, array[
  'image/jpeg', 'image/png', 'video/*', 'audio/mpeg', 'application/pdf',
  'application/zip', 'application/x-zip-compressed', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/vtt'
]);
```

Файлы, загруженные до приватного хранилища, переносит кнопка в админке на вкладке «Хранилище».

---

## 🎫 Билеты и оплата

Покупка создаёт бронь со статусом «Ожидает оплаты» и показывает QR для перевода. Администратор сверяет перевод и во вкладке «Билеты» админки нажимает «Оплачен». Только после этого покупатель видит QR-код для входа в «Моих билетах». QR подписан `NEXTAUTH_SECRET`, поэтому подделать его нельзя.

---

## 📋 Чеклист перед запуском

- [ ] Настроен `DATABASE_URL` в `.env`
- [ ] Настроен `OPENAI_API_KEY` в `.env`, в кабинете OpenAI стоит лимит расходов
- [ ] Выполнен `npx prisma db push`
- [ ] Выполнен `npx prisma db seed` с `SEED_ADMIN_PASSWORD`
- [ ] Если базу когда-то заполняли старым seed, сменены пароли `admin@kazfilmfest.kz`, `user@kazfilmfest.kz` и `director@kazfilmfest.kz`
- [ ] Проверена работа ChatBot (нажмите кнопку в правом углу)
- [ ] Проверена регистрация и вход
- [ ] Проверена подача заявки

---

## 📞 Поддержка

По вопросам интеграции и настройки:
- Email: torejannurmaganbet@gmail.com
- Prisma Docs: https://www.prisma.io/docs
- NextAuth Docs: https://next-auth.js.org
- OpenAI Docs: https://platform.openai.com/docs
