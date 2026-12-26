"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Clock } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { MockCategory, MockService } from "@/lib/mock-data";

interface ServicesCatalogProps {
  categories: MockCategory[];
  services: MockService[];
}

export function ServicesCatalog({ categories, services }: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filtered =
    activeCategory === "all"
      ? services
      : services.filter((s) => s.categoryId === activeCategory);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-full px-5 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
            activeCategory === "all"
              ? "bg-[#C9A96E] text-[#09090B] font-semibold"
              : "border border-white/15 text-zinc-300 hover:border-white/40"
          }`}
        >
          Все услуги
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`rounded-full px-5 py-2 text-xs uppercase tracking-[0.18em] transition-colors ${
              activeCategory === cat.id
                ? "bg-[#C9A96E] text-[#09090B] font-semibold"
                : "border border-white/15 text-zinc-300 hover:border-white/40"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((service) => (
          <div
            key={service.id}
            className="group rounded-2xl border border-white/10 bg-[#111114] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#C9A96E]/45 transition-colors"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-2xl sm:text-3xl text-white">
                  {service.name}
                </h3>
                {service.isPopular && (
                  <span className="rounded-full bg-[#C9A96E]/15 border border-[#C9A96E]/35 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#C9A96E] shrink-0">
                    Хит
                  </span>
                )}
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {service.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="space-y-0.5">
                <p className="text-lg font-semibold text-white">
                  {formatPrice(service.price)}
                </p>
                <p className="text-xs text-zinc-400 inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#C9A96E]" />
                  {service.durationMinutes} мин
                </p>
              </div>
              <Link
                href={`/booking?service=${service.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#DFC088] transition-colors"
              >
                Записаться
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
