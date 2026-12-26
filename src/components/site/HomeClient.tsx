"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { formatPrice, getGradeLabel } from "@/lib/format";
import { Reveal } from "./Reveal";
import type { MockBarber, MockReview, MockService } from "@/lib/mock-data";

interface HomeClientProps {
  services: MockService[];
  barbers: MockBarber[];
  reviews: MockReview[];
  botUsername: string;
}

const TICKER_ITEMS = [
  "Архитектурные стрижки",
  "Skin Fade",
  "Королевское бритьё",
  "ИИ-запись в Telegram",
  "Оплата Paycom",
  "4.96★ рейтинг клиентов",
  "Онлайн без звонков",
];

export function HomeClient({ services, barbers, reviews, botUsername }: HomeClientProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  const [reviewIdx, setReviewIdx] = useState(0);
  const [hoveredService, setHoveredService] = useState<string | null>(null);

  const popularServices = services.filter((s) => s.isPopular).slice(0, 5);
  const currentReview = reviews[reviewIdx] ?? reviews[0];

  const prevReview = () =>
    setReviewIdx((i) => (i - 1 + reviews.length) % reviews.length);
  const nextReview = () => setReviewIdx((i) => (i + 1) % reviews.length);

  return (
    <div className="bg-[#09090B] text-[#F4F4F5] overflow-hidden">
      {/* 1. HERO — Full-viewport Awwwards composition */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex items-end pb-16 sm:pb-24 pt-28 overflow-hidden"
      >
        <motion.div
          style={{ y: bgY }}
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <img
            src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1800&q=85"
            alt="Атмосфера барбершопа NOIR BLADE"
            className="h-[115%] w-full object-cover object-center brightness-[0.38] contrast-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/45 to-[#09090B]/55" />
          <div className="absolute inset-0 noise-overlay opacity-40" />
        </motion.div>

        <motion.div
          style={{ opacity: textOpacity }}
          className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8"
        >
          <div className="max-w-4xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-[11px] sm:text-xs uppercase tracking-[0.36em] text-[#C9A96E] mb-6"
            >
              Ташкент · Ежедневно 10:00 — 21:00
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(3.3rem,9vw,7.6rem)] leading-[0.9] tracking-[-0.02em] text-white"
            >
              Форма. Тишина.
              <br />
              <span className="text-[#C9A96E] italic">Характер.</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-8 flex flex-col sm:flex-row sm:items-center gap-6 justify-between border-t border-white/15 pt-7"
            >
              <p className="text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed">
                Премиальный мужской клуб с онлайн-записью на сайте, в Telegram Mini
                App и через ИИ-ассистента с оплатой Paycom.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] transition-all hover:bg-[#DFC088] hover:scale-[1.02]"
                >
                  Записаться
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/barbers"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-md px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition-all hover:border-[#C9A96E]/60 hover:text-[#C9A96E]"
                >
                  Мастера
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 2. TICKER / MARQUEE */}
      <div className="border-y border-white/10 bg-[#111114]/80 py-4 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-10 text-[11px] uppercase tracking-[0.28em] text-zinc-300 whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. POPULAR SERVICES — Editorial Interactive Rows */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-24 md:py-32">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A96E] mb-3">
                01 / Меню услуг
              </p>
              <h2 className="font-display text-4xl sm:text-6xl tracking-[-0.02em] text-white">
                Популярные ритуалы
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-300 hover:text-[#C9A96E] transition-colors"
            >
              Все услуги и цены
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {popularServices.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.05}>
              <Link
                href={`/booking?service=${service.id}`}
                onMouseEnter={() => setHoveredService(service.id)}
                onMouseLeave={() => setHoveredService(null)}
                className="group relative flex flex-col md:flex-row md:items-center justify-between gap-4 py-7 sm:py-8 px-2 -mx-2 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex items-start sm:items-center gap-5 sm:gap-8">
                  <span className="text-xs font-mono text-zinc-500 group-hover:text-[#C9A96E] transition-colors">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl text-white group-hover:translate-x-1.5 transition-transform duration-300">
                      {service.name}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1 max-w-xl">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 sm:gap-10 pl-9 md:pl-0 shrink-0">
                  <span className="text-xs uppercase tracking-[0.18em] text-zinc-400">
                    {service.durationMinutes} мин
                  </span>
                  <span className="text-lg font-medium text-white">
                    {formatPrice(service.price)}
                  </span>
                  <span
                    className={`h-10 w-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                      hoveredService === service.id
                        ? "border-[#C9A96E] bg-[#C9A96E] text-[#09090B]"
                        : "border-white/15 text-zinc-300"
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4. BARBERS PREVIEW — Vertical Portraits */}
      <section className="border-t border-white/10 bg-[#0D0D10] py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A96E] mb-3">
                  02 / Команда
                </p>
                <h2 className="font-display text-4xl sm:text-6xl tracking-[-0.02em] text-white">
                  Мастера клуба
                </h2>
              </div>
              <Link
                href="/barbers"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-300 hover:text-[#C9A96E] transition-colors"
              >
                Смотреть всех
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {barbers.slice(0, 4).map((barber, index) => (
              <Reveal key={barber.id} delay={index * 0.08}>
                <article className="group rounded-2xl border border-white/10 bg-[#111114] overflow-hidden transition-colors hover:border-[#C9A96E]/40">
                  <Link href={`/barbers/${barber.slug}`} className="block relative aspect-[3/4] overflow-hidden">
                    <img
                      src={barber.avatarUrl}
                      alt={barber.name}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 rounded-full bg-[#09090B]/75 backdrop-blur-md border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
                      {getGradeLabel(barber.grade)}
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-zinc-200">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#09090B]/75 backdrop-blur-md px-2.5 py-1">
                        <Star className="h-3.5 w-3.5 fill-[#C9A96E] text-[#C9A96E]" />
                        {barber.ratingAvg.toFixed(2)}
                      </span>
                      <span className="rounded-full bg-[#09090B]/75 backdrop-blur-md px-2.5 py-1 text-zinc-300">
                        {barber.experienceYears} лет стажа
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 space-y-4">
                    <div>
                      <h3 className="font-display text-2xl text-white">
                        {barber.name}
                      </h3>
                      <p className="text-xs text-[#C9A96E] mt-1 inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        Ближайший слот: {barber.nearestSlot}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/barbers/${barber.slug}`}
                        className="flex-1 text-center rounded-full border border-white/15 py-2 text-[11px] uppercase tracking-[0.16em] text-zinc-200 hover:border-white/40 transition-colors"
                      >
                        Профиль
                      </Link>
                      <Link
                        href={`/booking?barber=${barber.slug}`}
                        className="flex-1 text-center rounded-full bg-[#C9A96E] py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#09090B] hover:bg-[#DFC088] transition-colors"
                      >
                        Запись
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ATMOSPHERE & ADVANTAGES — Asymmetric Editorial Grid */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-8">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A96E]">
              03 / Атмосфера и сервис
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[1.02] text-white">
              Больше, чем просто стрижка
            </h2>
            <p className="text-zinc-400 leading-relaxed max-w-lg">
              Мы убрали всё лишнее: звонки, очереди и случайные результаты. Только
              выверенная геометрия, тёплый эспрессо, чистый инструмент и мгновенная
              запись в два клика.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              {[
                {
                  icon: Sparkles,
                  title: "ИИ-запись в Telegram",
                  text: "Напишите боту обычным текстом — он подберёт слот или предложит альтернативы.",
                },
                {
                  icon: ShieldCheck,
                  title: "Без овербукинга",
                  text: "Слоты защищены транзакциями PostgreSQL — ваше время точно ваше.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#111114] p-5 space-y-2.5"
                >
                  <item.icon className="h-5 w-5 text-[#C9A96E]" />
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-zinc-400">{item.text}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/10">
                <img
                  src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=85"
                  alt="Интерьер барбершопа"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
                <p className="font-display text-4xl text-[#C9A96E]">4.96</p>
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-400 mt-1">
                  Средняя оценка
                </p>
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="rounded-2xl border border-white/10 bg-[#111114] p-5">
                <p className="font-display text-4xl text-white">72%</p>
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-400 mt-1">
                  Возвращаемость
                </p>
              </div>
              <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/10">
                <img
                  src="https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=900&q=85"
                  alt="Работа мастера"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. REVIEWS SLIDER */}
      <section className="border-y border-white/10 bg-[#0D0D10] py-24 md:py-28">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="flex items-center justify-between mb-10">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A96E]">
              04 / Отзывы
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Предыдущий отзыв"
                onClick={prevReview}
                className="h-10 w-10 rounded-full border border-white/15 flex items-center justify-center text-white hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Следующий отзыв"
                onClick={nextReview}
                className="h-10 w-10 rounded-full border border-white/15 flex items-center justify-center text-white hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentReview.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-1">
                {Array.from({ length: currentReview.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-[#C9A96E] text-[#C9A96E]" />
                ))}
              </div>
              <blockquote className="font-display text-3xl sm:text-5xl leading-[1.15] text-white">
                «{currentReview.comment}»
              </blockquote>
              <div className="flex items-center justify-between pt-2 text-sm">
                <span className="text-white font-medium">{currentReview.clientName}</span>
                <span className="text-zinc-400">Мастер: {currentReview.barberName}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 7. CONTACTS + TELEGRAM CTA */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <Reveal className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#111114] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-[11px] uppercase tracking-[0.32em] text-[#C9A96E]">
                05 / Визит
              </p>
              <h2 className="font-display text-4xl text-white">
                Ждём вас в NOIR BLADE
              </h2>
              <div className="space-y-3 text-sm text-zinc-300 pt-2">
                <p className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-[#C9A96E] shrink-0" />
                  г. Ташкент, ул. Амира Темура, 108
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#C9A96E] shrink-0" />
                  Ежедневно с 10:00 до 21:00
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#C9A96E] shrink-0" />
                  +998 71 200 10 20
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] hover:bg-[#DFC088] transition-colors"
              >
                Онлайн-запись
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={`https://t.me/${botUsername}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-xs uppercase tracking-[0.16em] text-white hover:border-[#C9A96E]/60 hover:text-[#C9A96E] transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram-бот
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7 rounded-3xl border border-white/10 overflow-hidden bg-[#111114] min-h-[340px]">
            <iframe
              title="Карта расположения NOIR BLADE"
              src="https://www.openstreetmap.org/export/embed.html?bbox=69.275%2C41.320%2C69.295%2C41.335&layer=mapnik&marker=41.3275%2C69.285"
              className="w-full h-full min-h-[340px] grayscale invert-[0.9] contrast-[1.1]"
            />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
