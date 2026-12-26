"use client";

import { useEffect, useState } from "react";
import { Check, Calendar, Scissors, User } from "lucide-react";
import { addDaysToDateKey, formatDateRu, formatPrice, toDateKeyShop } from "@/lib/format";
import type { MockBarber, MockService } from "@/lib/mock-data";

interface MiniAppClientProps {
  services: MockService[];
  barbers: MockBarber[];
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        themeParams?: {
          bg_color?: string;
          text_color?: string;
          button_color?: string;
        };
      };
    };
  }
}

export function MiniAppClient({ services, barbers }: MiniAppClientProps) {
  const [tab, setTab] = useState<"book" | "my">("book");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const [date, setDate] = useState(toDateKeyShop(new Date()));
  const [time, setTime] = useState("15:00");
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    const wa = window.Telegram?.WebApp;
    if (wa) {
      wa.ready();
      wa.expand();
    }
  }, []);

  const dates = Array.from({ length: 5 }, (_, i) =>
    addDaysToDateKey(toDateKeyShop(new Date()), i)
  );
  const times = ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00", "19:30"];
  const service = services.find((s) => s.id === serviceId);
  const barber = barbers.find((b) => b.id === barberId);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] max-w-md mx-auto pb-10">
      <header className="sticky top-0 z-10 bg-[#09090B]/90 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">Telegram Mini App</p>
          <h1 className="font-display text-2xl text-white">NOIR BLADE</h1>
        </div>
        <div className="flex rounded-full border border-white/10 bg-[#111114] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab("book")}
            className={`rounded-full px-3 py-1.5 ${tab === "book" ? "bg-[#C9A96E] text-[#09090B] font-semibold" : "text-zinc-400"}`}
          >
            Запись
          </button>
          <button
            type="button"
            onClick={() => setTab("my")}
            className={`rounded-full px-3 py-1.5 ${tab === "my" ? "bg-[#C9A96E] text-[#09090B] font-semibold" : "text-zinc-400"}`}
          >
            Мои
          </button>
        </div>
      </header>

      <div className="p-4 space-y-5">
        {tab === "book" && !booked && (
          <>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-400 inline-flex items-center gap-1.5">
                <Scissors className="h-3.5 w-3.5 text-[#C9A96E]" /> Услуга
              </p>
              <div className="space-y-2">
                {services.slice(0, 5).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceId(s.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left flex items-center justify-between ${
                      serviceId === s.id ? "border-[#C9A96E] bg-[#C9A96E]/10" : "border-white/10 bg-[#111114]"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-[11px] text-zinc-400">{s.durationMinutes} мин</p>
                    </div>
                    <span className="text-xs font-semibold text-[#C9A96E]">{formatPrice(s.price)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-400 inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#C9A96E]" /> Мастер
              </p>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {barbers.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBarberId(b.id)}
                    className={`rounded-2xl border p-2.5 text-left shrink-0 w-32 ${
                      barberId === b.id ? "border-[#C9A96E] bg-[#C9A96E]/10" : "border-white/10 bg-[#111114]"
                    }`}
                  >
                    <img src={b.avatarUrl} alt={b.name} className="h-24 w-full object-cover object-top rounded-xl mb-2" />
                    <p className="text-xs font-medium text-white truncate">{b.name}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-400 inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#C9A96E]" /> Дата и время
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {dates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDate(d)}
                    className={`rounded-xl border px-3 py-2 text-xs shrink-0 capitalize ${
                      date === d ? "bg-[#C9A96E] text-[#09090B] border-[#C9A96E] font-semibold" : "border-white/10 bg-[#111114] text-zinc-300"
                    }`}
                  >
                    {formatDateRu(d)}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1">
                {times.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(t)}
                    className={`rounded-xl border py-2.5 text-xs ${
                      time === t ? "bg-[#C9A96E] text-[#09090B] border-[#C9A96E] font-semibold" : "border-white/10 bg-[#111114] text-zinc-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBooked(true)}
              className="w-full rounded-full bg-[#C9A96E] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B]"
            >
              Подтвердить · {service ? formatPrice(service.price) : ""}
            </button>
          </>
        )}

        {tab === "book" && booked && (
          <div className="rounded-3xl border border-white/10 bg-[#111114] p-7 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Check className="h-6 w-6" />
            </div>
            <h2 className="font-display text-3xl text-white">Запись создана!</h2>
            <p className="text-xs text-zinc-400">
              {service?.name} · {barber?.name}<br />{formatDateRu(date)}, {time}
            </p>
            <button
              type="button"
              onClick={() => { setBooked(false); setTab("my"); }}
              className="w-full rounded-full bg-[#C9A96E] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B]"
            >
              Перейти в «Мои записи»
            </button>
          </div>
        )}

        {tab === "my" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-4 space-y-2">
              <p className="text-sm font-medium text-white">{service?.name || "Стрижка + Борода"}</p>
              <p className="text-xs text-zinc-400">{barber?.name || "Азиз Каримов"} · {formatDateRu(date)}, {time}</p>
              <p className="text-[11px] text-[#C9A96E]">Оплата через Paycom доступна в чате бота</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
