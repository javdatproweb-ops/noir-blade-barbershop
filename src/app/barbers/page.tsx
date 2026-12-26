import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MOCK_BARBERS } from "@/lib/mock-data";
import { getGradeLabel } from "@/lib/format";
import { Clock, Star } from "lucide-react";

export const metadata = {
  title: "Мастера — NOIR BLADE",
};

export default function BarbersPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Команда
            </p>
            <h1 className="font-display text-5xl sm:text-7xl text-white">
              Наши мастера
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Выберите барбера по стилю работы, стажу, отзывам и ближайшему свободному
              окну.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MOCK_BARBERS.map((barber) => (
              <article
                key={barber.id}
                className="group rounded-2xl border border-white/10 bg-[#111114] overflow-hidden hover:border-[#C9A96E]/45 transition-colors flex flex-col"
              >
                <Link
                  href={`/barbers/${barber.slug}`}
                  className="block relative aspect-[3/4] overflow-hidden"
                >
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#09090B]/75 backdrop-blur-md border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">
                    {getGradeLabel(barber.grade)}
                  </span>
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#09090B]/75 backdrop-blur-md px-2.5 py-1 text-xs text-white">
                    <Star className="h-3.5 w-3.5 fill-[#C9A96E] text-[#C9A96E]" />
                    {barber.ratingAvg.toFixed(2)} ({barber.reviewsCount})
                  </span>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl text-white">{barber.name}</h2>
                    <p className="text-xs text-zinc-400">Стаж: {barber.experienceYears} лет</p>
                    <p className="text-xs text-[#C9A96E] inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {barber.nearestSlot}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/barbers/${barber.slug}`}
                      className="flex-1 text-center rounded-full border border-white/15 py-2.5 text-[11px] uppercase tracking-[0.16em] text-zinc-200 hover:border-white/40"
                    >
                      Подробнее
                    </Link>
                    <Link
                      href={`/booking?barber=${barber.slug}`}
                      className="flex-1 text-center rounded-full bg-[#C9A96E] py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#09090B] hover:bg-[#DFC088]"
                    >
                      Записаться
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
