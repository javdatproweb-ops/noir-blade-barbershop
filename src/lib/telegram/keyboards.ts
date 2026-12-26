import { InlineKeyboard, Keyboard } from "grammy";

export function mainMenuKeyboard(miniAppUrl: string): Keyboard {
  const kb = new Keyboard();
  if (miniAppUrl.startsWith("https://")) {
    kb.webApp("✂️ Записаться (Mini App)", miniAppUrl);
  } else {
    kb.text("✂️ Записаться");
  }
  return kb
    .text("🤖 Записаться через ИИ")
    .row()
    .text("📅 Мои записи")
    .text("📍 Контакты")
    .resized();
}

export function reminder24hKeyboard(bookingId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text("✅ Подтвердить", `bk_confirm:${bookingId}`)
    .text("🔄 Перенести", `bk_reschedule:${bookingId}`)
    .row()
    .text("❌ Отменить", `bk_cancel:${bookingId}`);
}

export function ratingKeyboard(bookingId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text("1⭐", `rev:${bookingId}:1`)
    .text("2⭐", `rev:${bookingId}:2`)
    .text("3⭐", `rev:${bookingId}:3`)
    .text("4⭐", `rev:${bookingId}:4`)
    .text("5⭐", `rev:${bookingId}:5`);
}

export function paycomButtonKeyboard(bookingId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text("💳 Оплатить через Paycom", `pay_paycom:${bookingId}`)
    .row()
    .text("❌ Отменить запись", `bk_cancel:${bookingId}`);
}

export function aiAlternativeKeyboard(params: {
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
  otherSlots: string[];
  otherDates: Array<{ date: string; label: string }>;
  otherBarbers: Array<{ barberId: string; name: string }>;
}): InlineKeyboard {
  const kb = new InlineKeyboard();

  if (params.otherSlots.length > 0) {
    params.otherSlots.slice(0, 4).forEach((slot, idx) => {
      kb.text(`🕐 ${slot}`, `ai_slot:${params.barberId}:${params.serviceId}:${params.date}:${slot}`);
      if (idx % 2 === 1) kb.row();
    });
    kb.row();
  }

  if (params.otherDates.length > 0) {
    params.otherDates.slice(0, 2).forEach((d) => {
      kb.text(`📅 ${d.label}`, `ai_date:${params.barberId}:${params.serviceId}:${d.date}`);
    });
    kb.row();
  }

  if (params.otherBarbers.length > 0) {
    params.otherBarbers.slice(0, 2).forEach((b) => {
      kb.text(`👤 ${b.name}`, `ai_barber:${b.barberId}:${params.serviceId}:${params.date}:${params.time}`);
    });
  }

  return kb;
}
