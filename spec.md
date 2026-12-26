# SPEC — Техническая спецификация проекта Барбершоп (`NOIR BLADE`)

## 1. Стек технологий
- **Framework:** Next.js (App Router), TypeScript (strict), React 19 / 18 (актуальная стабильная версия из `create-next-app`).
- **Стили и анимации:** Tailwind CSS, `framer-motion` (живые переходы, reveal, parallax, слайдер/lightbox), `lucide-react` (иконки).
- **Формы и валидация:** `zod`, `react-hook-form` (при необходимости).
- **БД и ORM:** Neon (PostgreSQL) + Prisma ORM (`@prisma/client`, расширение `btree_gist`).
- **Авторизация:** `jose` (JWT HS256 в `httpOnly` cookie), `bcryptjs` (хеши паролей), собственный верификатор Telegram `initData` (HMAC-SHA256 через Node `crypto`).
- **Telegram:** `grammY` (webhook на `/api/telegram/webhook`).
- **ИИ-агент:** OpenAI SDK / Gemini API с tool calling (провайдер инкапсулирован в `src/lib/ai/agent.ts` через env-ключи).
- **Оплата:** Telegram Payments API с Paycom/Payme provider token (`PAYCOM_PROVIDER_TOKEN`).
- **Графики аналитики:** `recharts` (или лёгкие SVG-графики + кастомная heatmap).
- **Тестирование:** Vitest (unit/concurrency-тесты слотов и бронирования) + Playwright (E2E в финальном этапе).
- **Линтинг и проверки:** ESLint (`next/core-web-vitals` + TypeScript), `tsc --noEmit`, `npm run build`.

---

## 2. Архитектура папок

```text
d:\Жавдат\barbershop\
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   │   └── ... (включая SQL с CREATE EXTENSION btree_gist и EXCLUDE USING gist)
│   └── seed.ts
├── public/
│   └── images/ (локальные/моковые ассеты для барберов, услуг, атмосферы)
├── src/
│   ├── app/
│   │   ├── (site)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                  # Главная (Awwwards landing)
│   │   │   ├── services/page.tsx         # Услуги
│   │   │   ├── barbers/page.tsx          # Мастера
│   │   │   ├── barbers/[slug]/page.tsx   # Страница мастера + галерея/lightbox
│   │   │   ├── booking/page.tsx          # Онлайн-запись
│   │   │   ├── about/page.tsx            # О нас
│   │   │   └── contacts/page.tsx         # Контакты
│   │   ├── tg/
│   │   │   └── page.tsx                  # Telegram Mini App
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   └── (dashboard)/              # Барберы, услуги, расписание, записи, отзывы, аналитика
│   │   ├── barber/
│   │   │   ├── login/page.tsx
│   │   │   └── (dashboard)/              # График, записи, клиенты/заметки, портфолио, статистика
│   │   └── api/
│   │       ├── auth/                     # login, logout, me
│   │       ├── services/                 # публичный список + CRUD (admin)
│   │       ├── barbers/                  # публичный список/slug + CRUD (admin)
│   │       ├── slots/                    # GET расчёт свободных слотов
│   │       ├── bookings/                 # POST создать, GET, PATCH (перенос/отмена/статус)
│   │       ├── reviews/                  # GET/POST/PATCH
│   │       ├── admin/analytics/          # KPI + heatmap
│   │       ├── barber/                   # профиль, исключения, клиенты, заметки, портфолио, статистика
│   │       ├── tg/                       # auth/me, bookings (валидация initData)
│   │       ├── telegram/webhook/route.ts # grammY webhook (команды, ИИ-агент, inline, Paycom payments)
│   │       └── cron/notifications/route.ts # 24h, 1h, post-visit уведомления
│   ├── lib/
│   │   ├── db.ts                         # Prisma singleton
│   │   ├── auth.ts                       # JWT cookie, RBAC helpers
│   │   ├── telegram-auth.ts              # HMAC-SHA256 проверка initData
│   │   ├── slots.ts                      # Генератор свободных слотов
│   │   ├── booking-service.ts            # Единый метод create/reschedule/cancel/status
│   │   ├── analytics.ts                  # Расчёт метрик и heatmap
│   │   ├── format.ts                     # Цены (UZS), даты, часовой пояс Asia/Tashkent
│   │   ├── telegram/
│   │   │   ├── bot.ts                    # Инициализация grammY
│   │   │   ├── notifications.ts          # Отправка + идемпотентный NotificationLog
│   │   │   ├── payments.ts               # sendInvoice (Paycom), pre_checkout_query, successful_payment
│   │   │   └── keyboards.ts              # Inline-клавиатуры (слоты, даты, мастера, отзывы)
│   │   └── ai/
│   │       ├── agent.ts                  # Диалоговый ИИ-агент для записи
│   │       ├── tools.ts                  # Tool definitions поверх booking-service и slots
│   │       └── session.ts                # Хранение контекста диалога в БД (BotConversation)
│   └── components/
│       ├── site/                         # Header, Footer, Hero, Reveal, Lightbox, ReviewsSlider, BookingWizard
│       ├── tg/                           # MiniApp UI
│       ├── admin/                        # Таблицы, формы, расписание, графики, Heatmap
│       └── barber/                       # ЛК мастера
├── prd.md
├── spec.md
├── tasks.md
└── tests/
    ├── booking.concurrency.test.ts
    └── e2e/                              # Финальный шаг
```

---

## 3. Схема базы данных (Prisma + PostgreSQL)

### Основные модели
- `User`: `id`, `email`/`login` (unique), `passwordHash`, `role` (`ADMIN` | `BARBER`), `name`, `createdAt`, `barberProfile` (optional 1:1).
- `Barber`: `id`, `userId` (unique, nullable), `slug` (unique), `name`, `grade` (`TOP` | `SENIOR` | `MASTER` | `JUNIOR`), `experienceYears`, `bio`, `approach`, `specialties` (`String[]`), `avatarUrl`, `sortOrder`, `isActive`, `telegramChatId` (nullable), `ratingAvg`, `reviewsCount`.
- `BarberGalleryItem`: `id`, `barberId`, `imageUrl`, `caption`, `sortOrder`.
- `ServiceCategory`: `id`, `name`, `slug` (unique), `sortOrder`.
- `Service`: `id`, `categoryId`, `name`, `description`, `durationMinutes`, `price` (Int, в сумах UZS), `isPopular`, `isActive`, `sortOrder`.
- `BarberService`: `barberId`, `serviceId`, `customPrice` (nullable), `customDurationMinutes` (nullable) — composite PK `(barberId, serviceId)`.
- `WorkingHours`: `id`, `barberId`, `dayOfWeek` (`0..6`), `isWorking`, `startTime` (`"10:00"`), `endTime` (`"21:00"`), `breakStart` (nullable), `breakEnd` (nullable). Unique `(barberId, dayOfWeek)`.
- `ScheduleException`: `id`, `barberId`, `type` (`DAY_OFF` | `VACATION` | `SICK_LEAVE` | `CUSTOM_HOURS` | `EXTRA_BREAK`), `date` (`Date`), `startTime` (nullable), `endTime` (nullable), `note` (nullable), `status` (`APPROVED` | `PENDING` | `REJECTED`).
- `Client`: `id`, `name`, `phone` (indexed), `telegramChatId` (unique, nullable), `telegramUsername` (nullable), `createdAt`.
- `ClientNote`: `id`, `clientId`, `barberId`, `note`, `updatedAt`. Unique `(clientId, barberId)`.
- `Booking`:
  - `id`, `token` (unique, для deep link `booking_<token>`), `clientId`, `barberId`, `serviceId`;
  - `startsAt` (`Timestamptz`), `endsAt` (`Timestamptz`);
  - `price` (Int, snapshot), `durationMinutes` (Int, snapshot);
  - `status` (`PENDING` | `CONFIRMED` | `COMPLETED` | `CANCELLED` | `NO_SHOW`);
  - `source` (`WEBSITE` | `TELEGRAM_MINI_APP` | `TELEGRAM_AI_BOT` | `ADMIN`);
  - `paymentStatus` (`UNPAID` | `PENDING` | `PAID` | `REFUNDED`);
  - `comment` (nullable), `cancelReason` (nullable), `createdAt`, `updatedAt`.
- `Payment`:
  - `id`, `bookingId` (unique), `provider` (`PAYCOM`), `amount` (Int), `currency` (`"UZS"`),
  - `status` (`PENDING` | `PAID` | `FAILED` | `REFUNDED`),
  - `invoicePayload` (unique), `telegramPaymentChargeId` (nullable), `providerPaymentChargeId` (nullable),
  - `rawPayload` (Json, nullable), `paidAt` (nullable), `createdAt`.
- `Review`: `id`, `bookingId` (unique, nullable), `clientId`, `barberId`, `rating` (`1..5`), `comment`, `adminReply` (nullable), `isPublished` (`Boolean`), `createdAt`.
- `NotificationLog`: `id`, `bookingId`, `type` (`CREATED` | `RESCHEDULED` | `CANCELLED` | `PAYMENT_SUCCEEDED` | `REMINDER_24H` | `REMINDER_1H` | `REVIEW_REQUEST` | `BARBER_NEW` | `BARBER_RESCHEDULED` | `BARBER_CANCELLED`), `channel` (`TELEGRAM`), `sentAt`, `status` (`SENT` | `FAILED`), `error` (nullable). **Unique `(bookingId, type)`.**
- `BotConversation`: `id`, `telegramChatId` (unique), `state` (Json — история сообщений/контекст ИИ-агента + ожидаемый ввод отзыва), `updatedAt`.

### Критический SQL constraint (в миграции)
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Booking"
  ADD CONSTRAINT booking_no_overlap
  EXCLUDE USING gist (
    "barberId" WITH =,
    tstzrange("startsAt", "endsAt", '[)') WITH &&
  )
  WHERE ("status" IN ('PENDING', 'CONFIRMED'));
```
При нарушении PostgreSQL возвращает код `23P01` (`exclusion_violation`). Сервис `booking-service.ts` перехватывает его и возвращает HTTP `409 Conflict` с `{ error: "Выбранное время только что заняли. Пожалуйста, выберите другой слот.", code: "SLOT_TAKEN" }`.

---

## 4. Движок расчёта слотов (`src/lib/slots.ts`)
- Часовой пояс барбершопа: `Asia/Tashkent` (`UTC+5`), задаётся через `SHOP_TIMEZONE`.
- Шаг сетки слотов: 30 минут (`SLOT_STEP_MINUTES = 30`).
- Алгоритм для `(barberId, serviceId, date)`:
  1. Определить длительность услуги (`customDurationMinutes ?? service.durationMinutes`).
  2. Загрузить `WorkingHours` на `dayOfWeek` и `ScheduleException` (со статусом `APPROVED`) на дату `date`.
  3. Если есть `DAY_OFF` / `VACATION` / `SICK_LEAVE` → вернуть `[]` и причину `reason` (для ИИ-агента и UI!).
  4. Если есть `CUSTOM_HOURS` → заменить `startTime` / `endTime` смены.
  5. Сформировать заблокированные интервалы: обеденный перерыв + `EXTRA_BREAK` + активные `Booking` (`PENDING`, `CONFIRMED`).
  6. Сгенерировать кандидаты `[t, t + duration)` в пределах смены, отфильтровать прошедшие (с буфером 15 минут) и пересекающиеся с заблокированными.
- Возвращать не только `slots[]`, но и `unavailableReason` (`DAY_OFF` | `VACATION` | `SICK_LEAVE` | `FULLY_BOOKED` | `NON_WORKING_DAY` | `null`), чтобы ИИ-агент и UI могли предложить альтернативу.

---

## 5. Ключевые API-контракты

### Публичные
- `GET /api/services` — категории и услуги.
- `GET /api/barbers` — активные барберы с рейтингом и ближайшим свободным слотом.
- `GET /api/barbers/[slug]` — профиль, портфолио, услуги, отзывы, ближайшие слоты.
- `GET /api/slots?barberId=&serviceId=&date=` — список свободных слотов + причина, если пусто.
- `POST /api/bookings` — единый метод создания записи (`WEBSITE`), возвращает `{ booking, telegramDeepLink }`. При конфликте → `409`.
- `GET /api/reviews?barberId=` — опубликованные отзывы.

### Telegram Mini App (`/api/tg/*`)
- Все защищены заголовком `x-telegram-init-data` (проверка HMAC-SHA256 с `TELEGRAM_BOT_TOKEN`).
- `GET /api/tg/bookings` — записи клиента.
- `POST /api/tg/bookings` — создать запись (источник `TELEGRAM_MINI_APP`).
- `PATCH /api/tg/bookings/[id]` — перенести или отменить свою запись.
- `POST /api/tg/bookings/[id]/invoice` — сформировать и отправить инвойс Paycom в чат.

### Авторизация и приватные роуты
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- `/api/admin/**` — проверка роли `ADMIN` (401/403).
- `/api/barber/**` — проверка роли `BARBER` и строгая фильтрация по `session.barberId`.
- `POST /api/telegram/webhook` — проверка `X-Telegram-Bot-Api-Secret-Token`.
- `GET|POST /api/cron/notifications` — проверка `Authorization: Bearer <CRON_SECRET>`.

---

## 6. Интеграция ИИ-агента и Paycom в боте

### ИИ-агент (`src/lib/ai/agent.ts`)
- Вход: текстовое сообщение пользователя + `telegramChatId` + контекст из `BotConversation`.
- Инструменты (function calling):
  - `get_services()`
  - `get_barbers(serviceId?)`
  - `check_slots(barberId, serviceId, date)`
  - `find_next_available_dates(barberId, serviceId, fromDate)`
  - `find_alternative_barbers(serviceId, date, time)`
  - `create_booking(barberId, serviceId, startsAt, clientName, phone)`
- Правило поведения:
  - если слот свободен → прислать карточку подтверждения с inline-кнопками «Подтвердить и записаться» / «Оплатить Paycom» / «Изменить»;
  - если время занято или у мастера выходной → **автоматически** вызвать `check_slots` / `find_next_available_dates` / `find_alternative_barbers` и прислать inline-кнопки:
    - `Другое время` (слоты этого дня),
    - `Другой день` (ближайшие свободные даты),
    - `Другой мастер` (барберы, свободные в это время).
- После успешной записи — уведомление об успехе + кнопка оплаты через Paycom (если ещё не оплачено).

### Оплата Paycom / Payme (`src/lib/telegram/payments.ts`)
- Валюта: `UZS`. Важно: Telegram Payments передаёт сумму в **тийинах** (`amount * 100`).
- `sendInvoice` с `provider_token: process.env.PAYCOM_PROVIDER_TOKEN`, уникальным `payload: pay_<bookingId>_<nonce>`.
- `pre_checkout_query`:
  1. Найти `Payment` и `Booking` по `invoice_payload`.
  2. Проверить, что `Booking.status IN ('PENDING', 'CONFIRMED')` и сумма совпадает.
  3. Вызвать `answerPreCheckoutQuery(true)` или `answerPreCheckoutQuery(false, { error_message })`.
- `successful_payment`:
  1. В транзакции обновить `Payment.status = 'PAID'`, сохранить `telegramPaymentChargeId` и `providerPaymentChargeId`.
  2. Обновить `Booking.paymentStatus = 'PAID'`, `Booking.status = 'CONFIRMED'`.
  3. Отправить клиенту подтверждение оплаты и записи, а мастеру — уведомление (идемпотентно через `NotificationLog`).

---

## 7. Дизайн-система лендинга (Awwwards direction)
- Палитра: глубокий обсидиан `#09090B`, вторичные поверхности `#111114`, тонкие границы `rgba(255,255,255,0.08)`, текст `#F4F4F5` / `#A1A1AA`, тёплый металлический акцент (матовое золото / шампань `#C9A96E`).
- Типографика: выразительный display-шрифт (`Syne` / `Cormorant Garamond` или `Playfair Display` + `Inter` с поддержкой кириллицы) через `next/font/google`, крупный трекинг/антитрекинг в заголовках.
- Движение (`framer-motion`): плавный stagger-reveal секций, параллакс фото в Hero, hover-интерактив на списке услуг и карточках мастеров, плавный lightbox в галерее, уважение к `prefers-reduced-motion`.
- Без «шаблонной» перегрузки: много воздуха, журнальный ритм секций в духе `supply.madebyoversight.com` и `recent.design`.

---

## 8. Переменные окружения (`.env.example`)
```env
DATABASE_URL=
JWT_SECRET=
SHOP_TIMEZONE=Asia/Tashkent
NEXT_PUBLIC_APP_URL=http://localhost:3000

TELEGRAM_BOT_TOKEN=
TELEGRAM_BOT_USERNAME=
TELEGRAM_WEBHOOK_SECRET=
PAYCOM_PROVIDER_TOKEN=

AI_PROVIDER=openai # openai | gemini
OPENAI_API_KEY=
GEMINI_API_KEY=

CRON_SECRET=
```
