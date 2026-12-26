export const SHOP_TIMEZONE = process.env.SHOP_TIMEZONE || "Asia/Tashkent";
export const SHOP_UTC_OFFSET_MINUTES = 5 * 60; // Asia/Tashkent is UTC+5 (no DST)

export function formatPrice(price: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(price)} сум`;
}

export function formatDateRu(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    weekday: "short",
    timeZone: "UTC",
  }).format(dt);
}

export function formatDateTimeShop(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: SHOP_TIMEZONE,
  }).format(date);
}

export function formatTimeShop(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: SHOP_TIMEZONE,
  }).format(date);
}

export function toDateKeyShop(date: Date): string {
  const shifted = new Date(date.getTime() + SHOP_UTC_OFFSET_MINUTES * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseTimeToMinutes(time: string): number {
  const [hh, mm] = time.split(":").map(Number);
  return hh * 60 + mm;
}

export function minutesToTime(totalMinutes: number): string {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function shopLocalToUtc(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const utcMs =
    Date.UTC(year, month - 1, day, hour, minute, 0, 0) -
    SHOP_UTC_OFFSET_MINUTES * 60 * 1000;
  return new Date(utcMs);
}

export function getDayOfWeekFromDateKey(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
}

export function addDaysToDateKey(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + days, 12, 0, 0));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getGradeLabel(grade: string): string {
  switch (grade) {
    case "TOP":
      return "Top Barber";
    case "SENIOR":
      return "Senior Barber";
    case "MASTER":
      return "Master Barber";
    case "JUNIOR":
      return "Junior Barber";
    default:
      return grade;
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "PENDING":
      return "Ожидает";
    case "CONFIRMED":
      return "Подтверждена";
    case "COMPLETED":
      return "Завершена";
    case "CANCELLED":
      return "Отменена";
    case "NO_SHOW":
      return "Неявка";
    default:
      return status;
  }
}
