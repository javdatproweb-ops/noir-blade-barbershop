import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "О нас — NOIR BLADE",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-16">
          <div className="max-w-3xl space-y-5">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Философия
            </p>
            <h1 className="font-display text-5xl sm:text-7xl text-white leading-[1.0]">
              Пространство, где ценят точность и тишину
            </h1>
            <p className="text-zinc-400 text-base leading-relaxed">
              NOIR BLADE создан для мужчин, которые не хотят тратить время на компромиссы.
              Мы объединили ремесло классических барберов, современный минимализм и
              цифровой сервис нового поколения.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { value: "4", label: "Мастера уровня Master–Top" },
              { value: "4.96", label: "Средняя оценка по отзывам" },
              { value: "24/7", label: "Онлайн и ИИ-запись в Telegram" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-white/10 bg-[#111114] p-8 space-y-2"
              >
                <p className="font-display text-6xl text-[#C9A96E]">{stat.value}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl overflow-hidden border border-white/10 aspect-[21/9]">
            <img
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1800&q=85"
              alt="Интерьер NOIR BLADE"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-10">
            <h2 className="font-display text-3xl text-white">Готовы к новому образу?</h2>
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] hover:bg-[#DFC088]"
            >
              Записаться
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
