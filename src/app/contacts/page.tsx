import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Clock, MapPin, Phone, Send } from "lucide-react";

export const metadata = {
  title: "Контакты — NOIR BLADE",
};

export default function ContactsPage() {
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-12">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Локация
            </p>
            <h1 className="font-display text-5xl sm:text-7xl text-white">Контакты</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#111114] p-8 space-y-6">
              <div className="space-y-4 text-sm text-zinc-200">
                <p className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#C9A96E] mt-0.5 shrink-0" />
                  <span>г. Ташкент, ул. Амира Темура, 108<br /><span className="text-zinc-500">Удобная парковка для гостей клуба</span></span>
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-[#C9A96E] shrink-0" />
                  <span>Ежедневно с 10:00 до 21:00</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#C9A96E] shrink-0" />
                  <a href="tel:+998712001020" className="hover:text-[#C9A96E] transition-colors">
                    +998 71 200 10 20
                  </a>
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <a
                  href={`https://t.me/${botUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C9A96E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] hover:bg-[#DFC088]"
                >
                  <Send className="h-4 w-4" />
                  Открыть Telegram-бота
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-white/10 overflow-hidden bg-[#111114] min-h-[380px]">
              <iframe
                title="Карта NOIR BLADE"
                src="https://www.openstreetmap.org/export/embed.html?bbox=69.275%2C41.320%2C69.295%2C41.335&layer=mapnik&marker=41.3275%2C69.285"
                className="w-full h-full min-h-[380px] grayscale invert-[0.9] contrast-[1.1]"
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
