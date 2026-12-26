"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Image as ImageIcon, LogOut, Star, User, BarChart3, Clock } from "lucide-react";
import { formatPrice, getGradeLabel } from "@/lib/format";
import type { MockBarber, MockReview } from "@/lib/mock-data";

interface BarberDashboardProps {
  barber: MockBarber;
  reviews: MockReview[];
}

const INITIAL_BOOKINGS = [
  { id: "b1", client: "Рустам Исмаилов", phone: "+998 90 123 45 67", service: "Стрижка + Борода", time: "Сегодня, 14:00", price: 310000, status: "CONFIRMED", note: "Высокий фейд 0.5, сверху 4 см, матовая глина." },
  { id: "b2", client: "Даниил Ким", phone: "+998 90 987 65 43", service: "Мужская стрижка", time: "Сегодня, 16:00", price: 220000, status: "CONFIRMED", note: "Предпочитает тишину и американо без сахара." },
  { id: "b3", client: "Фаррух Юсупов", phone: "+998 93 555 11 22", service: "Моделирование бороды", time: "Сегодня, 18:00", price: 160000, status: "PENDING", note: "Чувствительная кожа, использовать холодный компресс." },
];

export function BarberDashboard({ barber, reviews }: BarberDashboardProps) {
  const [tab, setTab] = useState<"bookings" | "schedule" | "portfolio" | "stats">("bookings");
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [exceptionType, setExceptionType] = useState("DAY_OFF");
  const [exceptionDate, setExceptionDate] = useState("");
  const [exceptionSaved, setExceptionSaved] = useState(false);

  const updateStatus = (id: string, status: string) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col lg:flex-row">
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0D0D10] p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <img src={barber.avatarUrl} alt={barber.name} className="h-11 w-11 rounded-full object-cover border border-[#C9A96E]/50" />
            <div>
              <p className="text-sm font-semibold text-white">{barber.name}</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">{getGradeLabel(barber.grade)}</p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "bookings", label: "Мои записи", icon: Calendar },
              { id: "schedule", label: "Мой график", icon: Clock },
              { id: "portfolio", label: "Портфолио", icon: ImageIcon },
              { id: "stats", label: "Статистика", icon: BarChart3 },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] shrink-0 transition-colors ${
                    tab === t.id
                      ? "bg-[#C9A96E] text-[#09090B] font-semibold"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>

        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-[#C9A96E] px-2">
          <LogOut className="h-3.5 w-3.5" /> На сайт
        </Link>
      </aside>

      <main className="flex-1 p-5 sm:p-8 space-y-8">
        <div className="border-b border-white/10 pb-5">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C9A96E]">Личный кабинет мастера</p>
          <h1 className="font-display text-3xl sm:text-4xl text-white mt-1">
            {tab === "bookings" && "Мои записи и клиенты"}
            {tab === "schedule" && "Мой график и исключения"}
            {tab === "portfolio" && "Портфолио работ"}
            {tab === "stats" && "Личная статистика и отзывы"}
          </h1>
        </div>

        {tab === "bookings" && (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-white/10 bg-[#111114] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-[#C9A96E]" />
                      <h3 className="text-white font-semibold">{b.client}</h3>
                      <span className="text-xs text-zinc-500">{b.phone}</span>
                    </div>
                    <p className="text-sm text-zinc-300">{b.service} · {b.time} · {formatPrice(b.price)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatus(b.id, "COMPLETED")}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                        b.status === "COMPLETED" ? "bg-emerald-500 text-black font-semibold" : "border border-emerald-500/40 text-emerald-300"
                      }`}
                    >
                      Завершена
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(b.id, "NO_SHOW")}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                        b.status === "NO_SHOW" ? "bg-red-500 text-white font-semibold" : "border border-red-500/40 text-red-300"
                      }`}
                    >
                      Неявка
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveNoteId(activeNoteId === b.id ? null : b.id)}
                      className="rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-zinc-300 hover:border-[#C9A96E]"
                    >
                      Заметка
                    </button>
                  </div>
                </div>

                {activeNoteId === b.id && (
                  <div className="pt-3 border-t border-white/10">
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-[#C9A96E] mb-1.5">
                      Приватная заметка о клиенте
                    </label>
                    <textarea
                      rows={2}
                      value={b.note}
                      onChange={(e) =>
                        setBookings((prev) =>
                          prev.map((item) => (item.id === b.id ? { ...item, note: e.target.value } : item))
                        )
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#09090B] p-3 text-xs text-white focus:border-[#C9A96E] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "schedule" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">Регулярный график</h2>
              <p className="text-sm text-zinc-400">Вт–Вс: 10:00 — 21:00 (обед 14:00 — 15:00)</p>
              <p className="text-sm text-zinc-400">Пн: выходной</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setExceptionSaved(true);
                setTimeout(() => setExceptionSaved(false), 3000);
              }}
              className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-4"
            >
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">Запросить исключение</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={exceptionType}
                  onChange={(e) => setExceptionType(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#09090B] px-3 py-2.5 text-sm text-white"
                >
                  <option value="DAY_OFF">Выходной (DAY_OFF)</option>
                  <option value="VACATION">Отпуск (VACATION)</option>
                  <option value="SICK_LEAVE">Больничный (SICK_LEAVE)</option>
                  <option value="EXTRA_BREAK">Доп. перерыв (EXTRA_BREAK)</option>
                  <option value="CUSTOM_HOURS">Особые часы (CUSTOM_HOURS)</option>
                </select>
                <input
                  type="date"
                  required
                  value={exceptionDate}
                  onChange={(e) => setExceptionDate(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#09090B] px-3 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#C9A96E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B]"
              >
                Отправить запрос
              </button>
              {exceptionSaved && (
                <p className="text-xs text-emerald-400">Запрос сохранён и отправлен администратору.</p>
              )}
            </form>
          </div>
        )}

        {tab === "portfolio" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {barber.gallery.map((g) => (
              <div key={g.id} className="rounded-2xl border border-white/10 bg-[#111114] overflow-hidden">
                <img src={g.imageUrl} alt={g.caption} className="h-56 w-full object-cover" />
                <p className="p-3 text-xs text-zinc-300">{g.caption}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "stats" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Записей (месяц)", value: "78" },
                { label: "Выручка", value: formatPrice(14200000) },
                { label: "Рейтинг", value: `${barber.ratingAvg.toFixed(2)}★` },
                { label: "Возвращаемость", value: "79%" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-[#111114] p-5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-400">{s.label}</p>
                  <p className="text-2xl font-semibold text-white mt-1">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">Отзывы обо мне</h2>
              {reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-white/10 bg-[#111114] p-5 space-y-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#C9A96E] text-[#C9A96E]" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-200">«{r.comment}»</p>
                  <p className="text-xs text-zinc-500">{r.clientName}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
