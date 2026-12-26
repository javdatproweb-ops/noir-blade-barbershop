import { addDaysToDateKey, getDayOfWeekFromDateKey } from "@/lib/format";
import { MOCK_BARBERS, MOCK_SERVICES } from "@/lib/mock-data";

export interface DemoBooking {
  id: string;
  token: string;
  chatId: string;
  clientName: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  price: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PENDING" | "PAID";
  createdAt: string;
}

const BASE_DEMO_SLOTS = ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00", "19:30"];
const DAY_OFF_MON_BARBERS = new Set(["brb-1", "brb-3"]);

const bookingsMap = new Map<string, DemoBooking>();
let seq = 1;

export function getDemoSlots(
  barberId: string,
  date: string
): { slots: string[]; unavailableReason: "DAY_OFF" | "FULLY_BOOKED" | null } {
  const dayOfWeek = getDayOfWeekFromDateKey(date);
  if (dayOfWeek === 1 && DAY_OFF_MON_BARBERS.has(barberId)) {
    return { slots: [], unavailableReason: "DAY_OFF" };
  }

  const busy = new Set<string>();
  for (const b of bookingsMap.values()) {
    if (
      b.barberId === barberId &&
      b.date === date &&
      b.status !== "CANCELLED"
    ) {
      busy.add(b.time);
    }
  }

  const slots = BASE_DEMO_SLOTS.filter((s) => !busy.has(s));
  return {
    slots,
    unavailableReason: slots.length === 0 ? "FULLY_BOOKED" : null,
  };
}

export function createDemoBooking(params: {
  chatId: string;
  clientName: string;
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
}): DemoBooking {
  const barber = MOCK_BARBERS.find((b) => b.id === params.barberId);
  const service = MOCK_SERVICES.find((s) => s.id === params.serviceId);
  if (!barber || !service) {
    throw new Error("Мастер или услуга не найдены");
  }

  const avail = getDemoSlots(params.barberId, params.date);
  if (!avail.slots.includes(params.time)) {
    throw new Error("Выбранное время уже занято или у мастера выходной");
  }

  const id = `demo-${seq++}`;
  const booking: DemoBooking = {
    id,
    token: `demo_${id}`,
    chatId: params.chatId,
    clientName: params.clientName,
    barberId: barber.id,
    barberName: barber.name,
    serviceId: service.id,
    serviceName: service.name,
    date: params.date,
    time: params.time,
    price: barber.grade === "TOP" ? service.price + 40000 : service.price,
    status: "CONFIRMED",
    paymentStatus: "UNPAID",
    createdAt: new Date().toISOString(),
  };

  bookingsMap.set(id, booking);
  return booking;
}

export function listDemoBookingsByChat(chatId: string): DemoBooking[] {
  return Array.from(bookingsMap.values())
    .filter((b) => b.chatId === chatId && b.status !== "CANCELLED")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export function findDemoBookingByToken(token: string): DemoBooking | null {
  for (const b of bookingsMap.values()) {
    if (b.token === token) return b;
  }
  return null;
}

export function confirmDemoBooking(id: string): DemoBooking | null {
  const b = bookingsMap.get(id);
  if (!b) return null;
  b.status = "CONFIRMED";
  return b;
}

export function cancelDemoBooking(id: string): DemoBooking | null {
  const b = bookingsMap.get(id);
  if (!b) return null;
  b.status = "CANCELLED";
  return b;
}

export function findDemoNextDates(
  barberId: string,
  fromDate: string,
  limit = 2
): Array<{ date: string; firstSlots: string[] }> {
  const found: Array<{ date: string; firstSlots: string[] }> = [];
  for (let i = 1; i <= 10 && found.length < limit; i++) {
    const d = addDaysToDateKey(fromDate, i);
    const avail = getDemoSlots(barberId, d);
    if (avail.slots.length > 0) {
      found.push({ date: d, firstSlots: avail.slots.slice(0, 3) });
    }
  }
  return found;
}

export function findDemoAlternativeBarbers(
  date: string,
  time: string,
  excludeBarberId?: string
): Array<{ barberId: string; name: string }> {
  const result: Array<{ barberId: string; name: string }> = [];
  for (const b of MOCK_BARBERS) {
    if (b.id === excludeBarberId) continue;
    const avail = getDemoSlots(b.id, date);
    if (avail.slots.includes(time)) {
      result.push({ barberId: b.id, name: b.name });
    }
  }
  return result;
}
