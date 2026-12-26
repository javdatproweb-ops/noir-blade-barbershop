import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BarberGallery } from "@/components/site/BarberGallery";
import { MOCK_BARBERS, MOCK_REVIEWS, MOCK_SERVICES } from "@/lib/mock-data";
import { formatPrice, getGradeLabel } from "@/lib/format";
import { ArrowUpRight, Clock, Star } from "lucide-react";

const QUICK_SLOTS = ["11:00", "12:30", "15:00", "16:30", "18:00", "19:30"];

export default async function BarberDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const barber = MOCK_BARBERS.find((b) => b.slug === slug);
  if (!barber) notFound();

  const reviews = MOCK_REVIEWS.filter((r) => r.barberId === barber.id);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-28 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-20">
          {/* Hero */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-white/10">
                <img
                  src={barber.avatarUrl}
                  alt={barber.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
                {getGradeLabel(barber.grade)} · {barber.experienceYears} лет стажа
              </p>
              <h1 className="font-display text-5xl sm:text-7xl text-white">
                {barber.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5">
                  <Star className="h-4 w-4 fill-[#C9A96E] text-[#C9A96E]" />
                  {barber.ratingAvg.toFixed(2)} ({barber.reviewsCount} отзывов)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A96E]/35 bg-[#C9A96E]/10 px-3.5 py-1.5 text-[#C9A96E]">
                  <Clock className="h-4 w-4" />
                  Ближайший слот: {barber.nearestSlot}
                </span>
              </div>
              <p className="text-zinc-300 text-base leading-relaxed max-w-2xl">
                {barber.bio}
              </p>
              <div className="rounded-2xl border border-white/10 bg-[#111114] p-5 max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A96E] mb-2">
                  Подход к работе
                </p>
                <p className="text-sm text-zinc-300 leading-relaxed">{barber.approach}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {barber.specialties.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  href={`/booking?barber=${barber.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] hover:bg-[#DFC088] transition-colors"
                >
                  Записаться к мастеру
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Gallery + Lightbox */}
          <section className="space-y-6">
            <h2 className="font-display text-4xl text-white">Портфолио работ</h2>
            <BarberGallery items={barber.gallery} barberName={barber.name} />
          </section>

          {/* Nearest slots */}
          <section className="rounded-3xl border border-white/10 bg-[#111114] p-7 sm:p-9 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#C9A96E]">
                  Быстрая запись
                </p>
                <h2 className="font-display text-3xl text-white mt-1">
                  Ближайшие свободные слоты
                </h2>
              </div>
              <Link
                href={`/booking?barber=${barber.slug}`}
                className="text-xs uppercase tracking-[0.18em] text-zinc-400 hover:text-[#C9A96E]"
              >
                Открыть календарь →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {QUICK_SLOTS.map((time) => (
                <Link
                  key={time}
                  href={`/booking?barber=${barber.slug}&time=${time}`}
                  className="rounded-xl border border-white/15 bg-[#17171C] px-5 py-3 text-sm font-medium text-white hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
                >
                  {time}
                </Link>
              ))}
            </div>
          </section>

          {/* Services of barber */}
          <section className="space-y-6">
            <h2 className="font-display text-4xl text-white">Услуги и цены мастера</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_SERVICES.slice(0, 6).map((service) => (
                <div
                  key={service.id}
                  className="rounded-2xl border border-white/10 bg-[#111114] p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-2xl text-white">{service.name}</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      {service.durationMinutes} мин · {formatPrice(barber.grade === "TOP" ? service.price + 40000 : service.price)}
                    </p>
                  </div>
                  <Link
                    href={`/booking?barber=${barber.slug}&service=${service.id}`}
                    className="rounded-full bg-[#C9A96E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#DFC088] shrink-0"
                  >
                    Выбрать
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section className="space-y-6">
            <h2 className="font-display text-4xl text-white">Отзывы клиентов</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(reviews.length > 0 ? reviews : MOCK_REVIEWS.slice(0, 2)).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-3"
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#C9A96E] text-[#C9A96E]" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">«{r.comment}»</p>
                  <p className="text-xs text-zinc-500">{r.clientName}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
