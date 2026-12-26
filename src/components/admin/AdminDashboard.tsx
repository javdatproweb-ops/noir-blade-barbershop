"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  LogOut,
  MessageSquare,
  Scissors,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { formatPrice, getGradeLabel } from "@/lib/format";
import type { AnalyticsSummary } from "@/lib/analytics";
import type { MockBarber, MockReview, MockService } from "@/lib/mock-data";

interface AdminDashboardProps {
  analytics: AnalyticsSummary;
  barbers: MockBarber[];
  services: MockService[];
  reviews: MockReview[];
}

const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const HOURS = ["10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"];

const MOCK_BOOKINGS = [
  { id: "b1", client: "Рустам Исмаилов", phone: "+998 90 123 45 67", barber: "Азиз Каримов", service: "Стрижка + Борода", time: "Сегодня, 14:00", price: 310000, status: "CONFIRMED", payment: "PAID" },
  { id: "b2", client: "Даниил Ким", phone: "+998 90 987 65 43", barber: "Тимур Рахимов", service: "Мужская стрижка", time: "Сегодня, 15:30", price: 180000, status: "CONFIRMED", payment: "UNPAID" },
  { id: "b3", client: "Фаррух Юсупов", phone: "+998 93 555 11 22", barber: "Сардор Алимов", service: "Фейд / Skin Fade", time: "Сегодня, 17:00", price: 160000, status: "COMPLETED", payment: "PAID" },
  { id: "b4", client: "Александр Петров", phone: "+998 97 777 88 99", barber: "Жавохир Назаров", service: "Моделирование бороды", time: "Завтра, 11:00", price: 120000, status: "PENDING", payment: "PENDING" },
];

export function AdminDashboard({ analytics, barbers, services, reviews }: AdminDashboardProps) {
  const [tab, setTab] = useState<"analytics" | "bookings" | "barbers" | "services" | "schedule" | "reviews">("analytics");
  const [period, setPeriod] = useState<"day" | "week" | "month">("month");
  const [selectedBarber, setSelectedBarber] = useState<string>("all");
  const [localReviews, setLocalReviews] = useState(
    reviews.map((r) => ({ ...r, published: true, reply: "" }))
  );

  const tabs = [
    { id: "analytics", label: "Аналитика", icon: BarChart3 },
    { id: "bookings", label: "Записи", icon: Calendar },
    { id: "barbers", label: "Мастера", icon: Users },
    { id: "services", label: "Услуги", icon: Scissors },
    { id: "schedule", label: "Расписание", icon: Clock },
    { id: "reviews", label: "Отзывы", icon: MessageSquare },
  ] as const;

  const filteredBookings =
    selectedBarber === "all"
      ? MOCK_BOOKINGS
      : MOCK_BOOKINGS.filter((b) => b.barber === selectedBarber);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0D0D10] p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">NOIR BLADE</p>
            <h1 className="font-display text-2xl text-white">Админ-панель</h1>
          </div>
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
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

        <div className="flex lg:flex-col gap-2">
          <Link href="/barber" className="text-xs text-zinc-400 hover:text-white px-2">
            → Кабинет мастера
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-[#C9A96E] px-2">
            <LogOut className="h-3.5 w-3.5" /> На сайт
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 space-y-8 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <h2 className="font-display text-3xl sm:text-4xl text-white">
            {tabs.find((t) => t.id === tab)?.label}
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            {(["day", "week", "month"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] ${
                  period === p
                    ? "bg-[#C9A96E] text-[#09090B] font-semibold"
                    : "border border-white/15 text-zinc-400"
                }`}
              >
                {p === "day" ? "День" : p === "week" ? "Неделя" : "Месяц"}
              </button>
            ))}
            <select
              value={selectedBarber}
              onChange={(e) => setSelectedBarber(e.target.value)}
              className="rounded-full border border-white/15 bg-[#111114] px-3.5 py-1.5 text-xs text-white focus:border-[#C9A96E] focus:outline-none"
            >
              <option value="all">Все мастера</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Analytics Tab */}
        {tab === "analytics" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Записи", value: String(analytics.totalBookings), sub: `Возвращаемость: ${analytics.returningClientsRate}%` },
                { label: "Факт. выручка", value: formatPrice(analytics.actualRevenue), sub: "По completed" },
                { label: "Прогноз выручки", value: formatPrice(analytics.forecastRevenue), sub: "По confirmed" },
                { label: "Загрузка", value: `${analytics.averageUtilization}%`, sub: `Отмены: ${analytics.cancelledRate}% · Неявки: ${analytics.noShowRate}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl border border-white/10 bg-[#111114] p-5 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">{kpi.label}</p>
                  <p className="text-xl sm:text-2xl font-semibold text-white">{kpi.value}</p>
                  <p className="text-xs text-[#C9A96E]">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">
                  Популярные услуги (выручка)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.topServices}>
                      <XAxis dataKey="name" stroke="#71717A" fontSize={11} />
                      <YAxis stroke="#71717A" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#111114", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12 }}
                      />
                      <Bar dataKey="revenue" fill="#C9A96E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">
                  Загрузка барберов (%)
                </h3>
                <div className="space-y-4 pt-2">
                  {analytics.barberUtilization.map((b) => (
                    <div key={b.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white">{b.name}</span>
                        <span className="text-[#C9A96E]">{b.utilization}% · {b.bookings} зап. · {formatPrice(b.revenue)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-[#C9A96E]" style={{ width: `${b.utilization}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Heatmap */}
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-4 overflow-x-auto">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-200">
                Тепловая карта загрузки (дни недели × часы)
              </h3>
              <div className="min-w-[600px] space-y-1.5">
                <div className="grid grid-cols-12 gap-1.5 text-[10px] text-zinc-500 pl-10">
                  {HOURS.map((h) => (
                    <span key={h} className="text-center col-span-1">{h}:00</span>
                  ))}
                </div>
                {analytics.heatmap.map((row, dayIdx) => (
                  <div key={DAYS[dayIdx]} className="grid grid-cols-12 gap-1.5 items-center">
                    <span className="text-xs text-zinc-400 col-span-1">{DAYS[dayIdx]}</span>
                    {row.map((val, hourIdx) => {
                      const intensity = Math.min(1, val / 10);
                      return (
                        <div
                          key={hourIdx}
                          title={`${DAYS[dayIdx]} ${HOURS[hourIdx]}:00 — ${val} записей`}
                          className="h-8 rounded-md col-span-1 flex items-center justify-center text-[10px] text-white/80"
                          style={{
                            backgroundColor: `rgba(201, 169, 110, ${0.08 + intensity * 0.85})`,
                          }}
                        >
                          {val}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {tab === "bookings" && (
          <div className="rounded-2xl border border-white/10 bg-[#111114] overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[780px]">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                <tr>
                  <th className="p-4">Клиент</th>
                  <th className="p-4">Мастер</th>
                  <th className="p-4">Услуга</th>
                  <th className="p-4">Время</th>
                  <th className="p-4">Сумма</th>
                  <th className="p-4">Оплата (Paycom)</th>
                  <th className="p-4">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <p className="text-white font-medium">{b.client}</p>
                      <p className="text-xs text-zinc-500">{b.phone}</p>
                    </td>
                    <td className="p-4 text-zinc-300">{b.barber}</td>
                    <td className="p-4 text-zinc-300">{b.service}</td>
                    <td className="p-4 text-zinc-300">{b.time}</td>
                    <td className="p-4 text-white">{formatPrice(b.price)}</td>
                    <td className="p-4">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                        b.payment === "PAID"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : b.payment === "PENDING"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/10 text-zinc-400"
                      }`}>
                        {b.payment}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-[#C9A96E]">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Barbers Tab */}
        {tab === "barbers" && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {barbers.map((b) => (
              <div key={b.id} className="rounded-2xl border border-white/10 bg-[#111114] overflow-hidden">
                <img src={b.avatarUrl} alt={b.name} className="h-44 w-full object-cover object-top" />
                <div className="p-4 space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A96E]">{getGradeLabel(b.grade)}</p>
                  <p className="font-display text-2xl text-white">{b.name}</p>
                  <p className="text-xs text-zinc-400">Стаж: {b.experienceYears} лет · ★ {b.ratingAvg.toFixed(2)}</p>
                  <p className="text-xs text-zinc-500">Slug: {b.slug}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Services Tab */}
        {tab === "services" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((s) => (
              <div key={s.id} className="rounded-2xl border border-white/10 bg-[#111114] p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-white font-medium">{s.name}</h3>
                  <p className="text-xs text-zinc-400 mt-1">{s.durationMinutes} мин</p>
                </div>
                <span className="text-sm font-semibold text-[#C9A96E]">{formatPrice(s.price)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Schedule Tab */}
        {tab === "schedule" && (
          <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 space-y-4">
            <p className="text-sm text-zinc-300">
              Регулярные графики (10:00–21:00, обед 14:00–15:00) и исключения:
              <span className="text-[#C9A96E] ml-1">DAY_OFF, VACATION, SICK_LEAVE, CUSTOM_HOURS, EXTRA_BREAK</span>.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {barbers.map((b) => (
                <div key={b.id} className="rounded-xl border border-white/10 bg-[#17171C] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{b.name}</p>
                    <p className="text-xs text-zinc-400">Вт–Вс: 10:00–21:00 (обед 14:00–15:00)</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 text-emerald-300 px-3 py-1 text-[10px] uppercase">Активен</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {tab === "reviews" && (
          <div className="space-y-4">
            {localReviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-white/10 bg-[#111114] p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-white font-medium">{r.clientName} → {r.barberName}</p>
                    <p className="text-sm text-zinc-300 mt-1">«{r.comment}»</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLocalReviews((prev) =>
                        prev.map((item) =>
                          item.id === r.id ? { ...item, published: !item.published } : item
                        )
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs shrink-0 ${
                      r.published ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {r.published ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r.published ? "Опубликован" : "Скрыт"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
