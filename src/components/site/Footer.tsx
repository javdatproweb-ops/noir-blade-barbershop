import Link from "next/link";
import { Send, MapPin, Clock, Phone } from "lucide-react";

export function Footer() {
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot";

  return (
    <footer className="border-t border-white/10 bg-[#070709] text-zinc-400">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-5 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#C9A96E]">
              Мужской клуб и барбершоп
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-white tracking-[0.06em]">
              NOIR BLADE
            </h2>
            <p className="text-sm leading-relaxed max-w-sm">
              Архитектурные мужские стрижки, королевское бритьё и спокойный ритм
              закрытого клуба в самом центре города.
            </p>
            <div className="pt-2">
              <a
                href={`https://t.me/${botUsername}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#C9A96E]/40 bg-[#C9A96E]/10 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#09090B] transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram-бот @{botUsername}
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.22em] text-white">Навигация</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/services" className="hover:text-white transition-colors">Услуги и цены</Link></li>
              <li><Link href="/barbers" className="hover:text-white transition-colors">Мастера</Link></li>
              <li><Link href="/booking" className="hover:text-white transition-colors">Онлайн-запись</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">О нас</Link></li>
              <li><Link href="/contacts" className="hover:text-white transition-colors">Контакты</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.22em] text-white">Контакты</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C9A96E] mt-0.5 shrink-0" />
                <span>г. Ташкент, ул. Амира Темура, 108</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[#C9A96E] shrink-0" />
                <span>Ежедневно с 10:00 до 21:00</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C9A96E] shrink-0" />
                <a href="tel:+998712001020" className="hover:text-white transition-colors">
                  +998 71 200 10 20
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} NOIR BLADE. Все права защищены.</p>
          <div className="flex items-center gap-5">
            <Link href="/tg" className="hover:text-zinc-300 transition-colors">Mini App</Link>
            <Link href="/barber/login" className="hover:text-zinc-300 transition-colors">Кабинет мастера</Link>
            <Link href="/admin/login" className="hover:text-zinc-300 transition-colors">Админ-панель</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
