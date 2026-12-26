"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, ChevronLeft, Clock, Send, AlertCircle, Calendar } from "lucide-react";
import { addDaysToDateKey, formatDateRu, formatPrice, getGradeLabel, toDateKeyShop } from "@/lib/format";
import type { MockBarber, MockService } from "@/lib/mock-data";

interface SlotItem {
  time: string;
  startsAt: string;
  endsAt: string;
}

interface BookingWizardProps {
  services: MockService[];
  barbers: MockBarber[];
}

export function BookingWizard({ services, barbers }: BookingWizardProps) {
  const searchParams = useSearchParams();
  const initialServiceParam = searchParams.get("service");
  const initialBarberParam = searchParams.get("barber");
  const initialDateParam = searchParams.get("date");

  const matchedService = services.find((s) => s.id === initialServiceParam);
  const matchedBarber = barbers.find(
    (b) => b.slug === initialBarberParam || b.id === initialBarberParam
  );

  const [step, setStep] = useState<number>(matchedService && matchedBarber ? 3 : matchedService ? 2 : 1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(matchedService?.id || "");
  const [selectedBarberId, setSelectedBarberId] = useState<string>(matchedBarber?.id || "");
  const [selectedDate, setSelectedDate] = useState<string>(
    initialDateParam || toDateKeyShop(new Date())
  );
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [unavailableReason, setUnavailableReason] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("+998 ");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    telegramDeepLink: string;
    token: string;
  } | null>(null);

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const selectedBarber = barbers.find((b) => b.id === selectedBarberId);

  const dateOptions = Array.from({ length: 7 }, (_, i) =>
    addDaysToDateKey(toDateKeyShop(new Date()), i)
  );

  const fetchSlots = async (barberId: string, serviceId: string, date: string) => {
    setLoadingSlots(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/slots?barberId=${encodeURIComponent(barberId)}&serviceId=${encodeURIComponent(serviceId)}&date=${encodeURIComponent(date)}`
      );
      const data = await res.json();
      setSlots(data.slots || []);
      setUnavailableReason(data.unavailableReason || null);
    } catch {
      setError("Не удалось загрузить свободные слоты");
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (selectedBarberId && selectedServiceId && selectedDate) {
      fetchSlots(selectedBarberId, selectedServiceId, selectedDate);
    }
  }, [selectedBarberId, selectedServiceId, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !selectedBarberId || !selectedServiceId) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barberId: selectedBarberId,
          serviceId: selectedServiceId,
          startsAt: selectedSlot.startsAt,
          clientName,
          clientPhone,
          comment: comment || undefined,
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setError(data.error || "Время только что заняли. Выберите другой слот.");
        setSelectedSlot(null);
        await fetchSlots(selectedBarberId, selectedServiceId, selectedDate);
        setStep(3);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Не удалось оформить запись");
        return;
      }
      setSuccess({
        telegramDeepLink: data.telegramDeepLink,
        token: data.booking.token,
      });
      setStep(5);
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#111114] p-6 sm:p-10">
      {/* Progress */}
      <div className="flex items-center justify-between gap-2 pb-8 mb-8 border-b border-white/10 overflow-x-auto">
        {[
          { num: 1, label: "Услуга" },
          { num: 2, label: "Мастер" },
          { num: 3, label: "Дата и время" },
          { num: 4, label: "Контакты" },
          { num: 5, label: "Готово" },
        ].map((item) => (
          <div key={item.num} className="flex items-center gap-2 shrink-0">
            <span
              className={`h-7 w-7 rounded-full text-xs font-semibold flex items-center justify-center transition-colors ${
                step === item.num
                  ? "bg-[#C9A96E] text-[#09090B]"
                  : step > item.num
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-white/5 text-zinc-500 border border-white/10"
              }`}
            >
              {step > item.num ? <Check className="h-3.5 w-3.5" /> : item.num}
            </span>
            <span
              className={`text-xs uppercase tracking-[0.14em] ${
                step >= item.num ? "text-zinc-200" : "text-zinc-500"
              }`}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 flex items-center gap-3 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Service */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="font-display text-3xl text-white mb-6">Выберите услугу</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => {
                  setSelectedServiceId(service.id);
                  setSelectedSlot(null);
                  setStep(selectedBarberId ? 3 : 2);
                }}
                className={`text-left rounded-2xl border p-5 transition-all ${
                  selectedServiceId === service.id
                    ? "border-[#C9A96E] bg-[#C9A96E]/10"
                    : "border-white/10 bg-[#17171C] hover:border-white/30"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-2xl text-white">{service.name}</h3>
                  <span className="text-sm font-semibold text-[#C9A96E] shrink-0">
                    {formatPrice(service.price)}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1.5">{service.description}</p>
                <p className="text-xs text-zinc-500 mt-3 inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {service.durationMinutes} мин
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Barber */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl text-white">Выберите мастера</h2>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-zinc-400 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" /> Назад
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {barbers.map((barber) => (
              <button
                key={barber.id}
                type="button"
                onClick={() => {
                  setSelectedBarberId(barber.id);
                  setSelectedSlot(null);
                  setStep(3);
                }}
                className={`text-left rounded-2xl border overflow-hidden transition-all ${
                  selectedBarberId === barber.id
                    ? "border-[#C9A96E] bg-[#C9A96E]/10"
                    : "border-white/10 bg-[#17171C] hover:border-white/30"
                }`}
              >
                <img
                  src={barber.avatarUrl}
                  alt={barber.name}
                  className="h-48 w-full object-cover object-top"
                />
                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C9A96E]">
                    {getGradeLabel(barber.grade)}
                  </p>
                  <p className="font-display text-xl text-white mt-0.5">{barber.name}</p>
                  <p className="text-xs text-zinc-400 mt-1">★ {barber.ratingAvg.toFixed(2)} · {barber.experienceYears} лет</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Date & Slots */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl text-white">Дата и свободное время</h2>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-zinc-400 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" /> Назад
            </button>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {dateOptions.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDate(d);
                  setSelectedSlot(null);
                }}
                className={`rounded-2xl border px-4 py-3 text-left shrink-0 transition-colors ${
                  selectedDate === d
                    ? "border-[#C9A96E] bg-[#C9A96E] text-[#09090B] font-semibold"
                    : "border-white/10 bg-[#17171C] text-zinc-200 hover:border-white/30"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs capitalize">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDateRu(d)}
                </span>
              </button>
            ))}
          </div>

          {loadingSlots ? (
            <div className="py-10 text-center text-sm text-zinc-400">
              Загружаем доступные окна...
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#17171C] p-6 text-center space-y-2">
              <p className="text-white font-medium">
                {unavailableReason === "DAY_OFF" || unavailableReason === "VACATION" || unavailableReason === "SICK_LEAVE"
                  ? "У мастера в этот день выходной."
                  : "На выбранную дату свободных окон не осталось."}
              </p>
              <p className="text-xs text-zinc-400">
                Попробуйте выбрать другой день или другого мастера.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
              {slots.map((slot) => (
                <button
                  key={slot.startsAt}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(slot);
                    setStep(4);
                  }}
                  className={`rounded-xl border py-3 text-sm font-medium transition-colors ${
                    selectedSlot?.startsAt === slot.startsAt
                      ? "border-[#C9A96E] bg-[#C9A96E] text-[#09090B]"
                      : "border-white/10 bg-[#17171C] text-zinc-100 hover:border-[#C9A96E]/60 hover:text-[#C9A96E]"
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Client details */}
      {step === 4 && (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl text-white">Ваши контакты</h2>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-zinc-400 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" /> Назад
            </button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#17171C] p-4 text-sm space-y-1 text-zinc-300">
            <p><span className="text-zinc-500">Услуга:</span> {selectedService?.name} ({selectedService ? formatPrice(selectedService.price) : ""})</p>
            <p><span className="text-zinc-500">Мастер:</span> {selectedBarber?.name}</p>
            <p><span className="text-zinc-500">Время:</span> {formatDateRu(selectedDate)}, {selectedSlot?.time}</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-zinc-400 mb-2">
                Ваше имя *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Например, Рустам"
                className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-white focus:border-[#C9A96E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-zinc-400 mb-2">
                Номер телефона *
              </label>
              <input
                type="tel"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-white focus:border-[#C9A96E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-zinc-400 mb-2">
                Пожелания к стрижке
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Необязательно"
                className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-white focus:border-[#C9A96E] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#C9A96E] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] hover:bg-[#DFC088] transition-colors disabled:opacity-50"
          >
            {submitting ? "Оформляем запись..." : "Подтвердить запись"}
          </button>
        </form>
      )}

      {/* Step 5: Confirmation */}
      {step === 5 && success && (
        <div className="text-center py-8 max-w-lg mx-auto space-y-6">
          <div className="mx-auto h-14 w-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Check className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-4xl text-white">Вы записаны!</h2>
            <p className="text-sm text-zinc-400">
              {selectedBarber?.name} ждёт вас {formatDateRu(selectedDate)} в {selectedSlot?.time}.
            </p>
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <a
              href={success.telegramDeepLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#229ED9] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:brightness-110 transition"
            >
              <Send className="h-4 w-4" />
              Получать напоминания в Telegram
            </a>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 text-xs uppercase tracking-[0.16em] text-zinc-200 hover:border-white/40"
            >
              Вернуться на главную
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
