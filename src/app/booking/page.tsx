import { Suspense } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BookingWizard } from "@/components/site/BookingWizard";
import { MOCK_BARBERS, MOCK_SERVICES } from "@/lib/mock-data";

export const metadata = {
  title: "Онлайн-запись — NOIR BLADE",
};

export default function BookingPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-32 pb-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-10">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Онлайн-запись
            </p>
            <h1 className="font-display text-5xl sm:text-6xl text-white">
              Выберите время визита
            </h1>
            <p className="text-sm text-zinc-400">
              После подтверждения можно подключить напоминания и оплату Paycom в Telegram.
            </p>
          </div>
          <Suspense fallback={<div className="text-zinc-400 text-sm">Загрузка формы...</div>}>
            <BookingWizard services={MOCK_SERVICES} barbers={MOCK_BARBERS} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
