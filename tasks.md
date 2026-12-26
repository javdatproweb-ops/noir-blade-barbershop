# TASKS — Поэтапный план реализации (`NOIR BLADE`)

> **Важно:** после создания этого файла реализация **не начинается** до утверждения пользователем.  
> После каждого этапа выполняются проверки: `npm run lint`, `npx tsc --noEmit`, `npm run build`.  
> После завершения **Этапа 1** обязательно выполняются коммит и отправка в GitHub с предварительной проверкой аккаунта (`javdatproweb-ops`).

---

## Этап 0. Проектирование (текущий)
- [x] Создать отдельную папку проекта `d:\Жавдат\barbershop`
- [x] Подготовить `prd.md`
- [x] Подготовить `spec.md`
- [x] Подготовить `tasks.md`
- [ ] **Получить утверждение пользователя на переход к Этапу 1**

---

## Этап 1. Инициализация проекта, Prisma, `btree_gist` и Seed + GitHub
- [ ] Инициализировать Next.js (App Router, TypeScript, Tailwind CSS, ESLint) в `d:\Жавдат\barbershop`
- [ ] Установить зависимости (`prisma`, `@prisma/client`, `bcryptjs`, `jose`, `zod`, `framer-motion`, `lucide-react`, `grammy`, `vitest`, `recharts`)
- [ ] Создать `.env.example` и конфиг проекта (`next.config.ts`, `tsconfig.json`, `eslint.config.*`)
- [ ] Описать полную схему БД в `prisma/schema.prisma` (включая `Payment`, `NotificationLog` с unique `(bookingId, type)`, `BotConversation`, `ScheduleException` всех 5 типов, `ClientNote`)
- [ ] Создать миграцию Prisma и добавить SQL-миграцию с `CREATE EXTENSION IF NOT EXISTS btree_gist;` и `EXCLUDE USING gist` constraint на `Booking`
- [ ] Написать `prisma/seed.ts` с реалистичными мокап-данными (админ, 4–5 барберов с `slug` и галереей, категории и услуги, регулярные графики, исключения, клиенты, записи, отзывы)
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`
- [ ] **GitHub (обязательно после Этапа 1):** проверить `gh auth status`, `git remote -v`, `git config`; убедиться, что активен `javdatproweb-ops`, сделать первый коммит и push в репозиторий GitHub

---

## Этап 2. Движок расчёта слотов, единый Booking API и тесты конкурентности
- [ ] Реализовать `src/lib/format.ts` (форматирование UZS, дат и времени в `Asia/Tashkent`)
- [ ] Реализовать `src/lib/auth.ts` (JWT в `httpOnly` cookie, `requireRole('ADMIN' | 'BARBER')`)
- [ ] Реализовать `src/lib/slots.ts` (расчёт свободных слотов + причина недоступности `unavailableReason`)
- [ ] Реализовать `src/lib/booking-service.ts` (`createBooking`, `rescheduleBooking`, `cancelBooking`, `updateBookingStatus` с перехватом PostgreSQL `23P01` → `409 Conflict`)
- [ ] Создать API-роуты: `/api/services`, `/api/barbers`, `/api/barbers/[slug]`, `/api/slots`, `/api/bookings`, `/api/reviews`, `/api/auth/*`
- [ ] Написать unit-тесты для генератора слотов и тест параллельного бронирования одного слота (один успех `201`, остальные `409`)
- [ ] Проверить `vitest`, `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 3. Многостраничный сайт (Awwwards-лендинг + страницы + онлайн-запись)
- [ ] Настроить дизайн-систему в `globals.css` (обсидиан + матовое золото `#C9A96E`, шрифты с кириллицей, smooth reveal, `prefers-reduced-motion`)
- [ ] Собрать общие компоненты: `Header` (адаптивное меню + кнопка записи), `Footer`, `Reveal`, `CustomCursor`/hover-эффекты
- [ ] **Главная (`/`)** по референсам `supply.madebyoversight.com` и `recent.design`:
  - Full-viewport Hero с кинетической типографикой, параллаксом и тикером
  - Популярные услуги (editorial-список с ценами и переходом в запись)
  - Превью-карточки мастеров с ближайшим свободным слотом
  - Блок атмосферы и преимуществ
  - Слайдер отзывов
  - Контакты, карта и ссылки на Telegram-бота
- [ ] **Услуги (`/services`)** — категории, длительность, цена, переход `/booking?service=...`
- [ ] **Мастера (`/barbers`)** — карточки всех активных барберов с ближайшим слотом
- [ ] **Страница мастера (`/barbers/[slug]`)** — hero, подход, теги специализаций, интерактивный слайдер портфолио с lightbox, ближайшие слоты, услуги мастера, отзывы о мастере
- [ ] **Онлайн-запись (`/booking`)** — пошаговая форма (`?barber=&service=`), обработка 409 с обновлением слотов, экран успеха с кнопкой `https://t.me/<bot>?start=booking_<token>`
- [ ] **О нас (`/about`)** и **Контакты (`/contacts`)**
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 4. Админ-панель (`/admin`) и дашборд аналитики
- [ ] Страница входа `/admin/login` и защищённый layout с RBAC (`ADMIN`)
- [ ] CRUD барберов (профиль, `slug`, фото, галерея, порядок, активность, привязка логина ЛК и `telegramChatId`)
- [ ] CRUD услуг и категорий (название, длительность, цена, привязка к барберам)
- [ ] Редактор расписания барберов (регулярный график, обед, `DAY_OFF`, `VACATION`, `SICK_LEAVE`, `CUSTOM_HOURS`, `EXTRA_BREAK`)
- [ ] Управление записями (календарь/таблица с фильтрами, создание вручную, перенос, отмена, статусы `completed`/`no_show`, статус оплаты)
- [ ] Модерация отзывов (публикация/скрытие, ответ администратора)
- [ ] **Дашборд аналитики** (день / неделя / месяц / произвольный период + фильтр по мастеру): записи, выручка (факт и прогноз), топ услуг, загрузка барберов %, отмены %, неявки %, возвращаемость клиентов, тепловая карта (дни недели × часы)
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 5. Личный кабинет мастера (`/barber`)
- [ ] Страница входа `/barber/login` и защищённый layout с RBAC (`BARBER`, только свои данные)
- [ ] Своё расписание и список записей (сегодня / неделя / календарь)
- [ ] Смена статуса своих записей (`completed`, `no_show`)
- [ ] Карточка клиента: история визитов и приватные заметки мастера (`ClientNote`)
- [ ] Просмотр графика и добавление/запрос исключений (обед, выходной, отпуск, больничный)
- [ ] Редактирование описания и загрузка/сортировка фото в портфолио
- [ ] Личная статистика (записи, выручка, рейтинг, возвращаемость, отзывы)
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 6. Telegram Mini App (`/tg`) и единый Telegram-бот (`grammY`)
- [ ] Реализовать серверную валидацию Telegram `initData` (HMAC-SHA256)
- [ ] Сверстать мобильный интерфейс `/tg` с поддержкой `WebApp.themeParams`: запись (услуга → мастер → дата/время), «Мои записи», перенос и отмена
- [ ] Настроить единого бота `grammY` и webhook `/api/telegram/webhook` с проверкой `X-Telegram-Bot-Api-Secret-Token`
- [ ] Команда `/start` + обработка deep link `booking_<token>` (привязка записей с сайта к `telegramChatId`)
- [ ] Меню бота: «Записаться» (Mini App), «Мои записи», «Контакты»
- [ ] Уведомления клиенту (создание, перенос, отмена) и мастеру (новые записи, переносы, отмены) с записью в `NotificationLog`
- [ ] Inline-кнопки в напоминании за 24 ч («Подтвердить» / «Перенести» / «Отменить») и сбор отзывов после визита (1–5 звёзд inline + текст)
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 7. Подключение ИИ-агента к Telegram-боту
- [ ] Создать модель/хранилище диалога `BotConversation` в `src/lib/ai/session.ts`
- [ ] Реализовать tools в `src/lib/ai/tools.ts` поверх `slots.ts` и `booking-service.ts` (`get_services`, `get_barbers`, `check_slots`, `find_next_available_dates`, `find_alternative_barbers`, `create_booking`)
- [ ] Реализовать диалоговый ИИ-агент `src/lib/ai/agent.ts` (поддержка OpenAI / Gemini через env)
- [ ] Обработка успешной записи: структурированное сообщение с деталями визита и inline-кнопками управления / оплаты
- [ ] Обработка занятого слота или выходного/отпуска/больничного у барбера: сообщение с объяснением и inline-кнопками:
  - «Выбрать другое время» (свободные слоты этого дня)
  - «Выбрать другой день» (ближайшие даты с окнами)
  - «Выбрать другого мастера» (доступные мастера на это же время)
- [ ] Обработка callback-нажатий этих inline-кнопок и доведение клиента до подтверждения записи
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 8. Оплата через Telegram-бота (Paycom / Payme)
- [ ] Реализовать `src/lib/telegram/payments.ts` (`sendInvoice` с `PAYCOM_PROVIDER_TOKEN`, сумма в тийинах `amount * 100`, валюта `UZS`)
- [ ] Встроить кнопку «Оплатить через Paycom» после создания записи в боте (как обычной, так и через ИИ-агента) и из Mini App
- [ ] Обработать `pre_checkout_query` (проверка актуальности записи, статуса и суммы)
- [ ] Обработать `successful_payment` (транзакционно обновить `Payment` и `Booking`, сохранить `chargeId`, отправить квитанцию клиенту и уведомление мастеру с идемпотентностью через `NotificationLog`)
- [ ] Отобразить статусы оплат (`UNPAID` / `PENDING` / `PAID` / `REFUNDED`) в админ-панели и ЛК мастера
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 9. Планировщик уведомлений (`/api/cron/notifications`) и инструкции по деплою
- [ ] Реализовать `/api/cron/notifications` с проверкой `CRON_SECRET`:
  - напоминание за 24 ч (с inline-кнопками),
  - напоминание за 1 ч,
  - запрос отзыва (`completed` или +30 мин после окончания),
  - строгая идемпотентность через `NotificationLog (bookingId, type)`
- [ ] Подготовить подробные пошаговые инструкции для пользователя (со всеми кликами и переходами):
  1. Neon (создание БД, получение `DATABASE_URL`, проверка `btree_gist`)
  2. Telegram `@BotFather` (создание бота, Mini App, webhook, secret token)
  3. Paycom / Payme (получение тестового и боевого `provider_token` и привязка в `@BotFather`)
  4. API-ключ ИИ-провайдера (OpenAI / Gemini)
  5. Vercel (деплой и все переменные окружения)
  6. Внешний Cron (`cron-job.org` или Upstash QStash)
- [ ] Проверить `npm run lint`, `npx tsc --noEmit`, `npm run build`

---

## Этап 10. Финальная проверка, E2E и сложные тесты
- [ ] Сквозные E2E-тесты (Playwright): лендинг, `/barbers/[slug]` + lightbox, `/booking` (включая конфликт 409), вход в `/admin` и `/barber`, аналитика
- [ ] Тестирование сценариев бота (webhook payload simulation): `/start booking_<token>`, ИИ-агент (успех и занятый слот/выходной с inline-кнопками), `pre_checkout_query` и `successful_payment` (Paycom), идемпотентность cron
- [ ] Финальная проверка: `npm run lint`, `npx tsc --noEmit`, `npm run build` и отчёт пользователю
