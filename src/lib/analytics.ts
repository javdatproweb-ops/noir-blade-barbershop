import { BookingStatus } from "@prisma/client";
import { prisma } from "./db";
import { SHOP_UTC_OFFSET_MINUTES } from "./format";

export interface AnalyticsSummary {
  totalBookings: number;
  actualRevenue: number;
  forecastRevenue: number;
  cancelledCount: number;
  cancelledRate: number;
  noShowCount: number;
  noShowRate: number;
  returningClientsRate: number;
  averageUtilization: number;
  topServices: Array<{ name: string; count: number; revenue: number }>;
  barberUtilization: Array<{ name: string; utilization: number; revenue: number; bookings: number }>;
  heatmap: number[][]; // 7 days (Пн..Вс) x 11 hours (10..20)
}

export function getMockAnalytics(): AnalyticsSummary {
  return {
    totalBookings: 248,
    actualRevenue: 34820000,
    forecastRevenue: 9640000,
    cancelledCount: 18,
    cancelledRate: 7.3,
    noShowCount: 9,
    noShowRate: 3.6,
    returningClientsRate: 71.4,
    averageUtilization: 78.5,
    topServices: [
      { name: "Стрижка + Борода", count: 84, revenue: 22680000 },
      { name: "Мужская стрижка", count: 76, revenue: 13680000 },
      { name: "Фейд / Skin Fade", count: 52, revenue: 8320000 },
      { name: "Моделирование бороды", count: 36, revenue: 4320000 },
    ],
    barberUtilization: [
      { name: "Азиз Каримов", utilization: 89, revenue: 14200000, bookings: 78 },
      { name: "Тимур Рахимов", utilization: 81, revenue: 10900000, bookings: 64 },
      { name: "Сардор Алимов", utilization: 76, revenue: 9800000, bookings: 58 },
      { name: "Жавохир Назаров", utilization: 68, revenue: 7560000, bookings: 48 },
    ],
    heatmap: [
      [2, 3, 4, 5, 3, 6, 7, 8, 9, 7, 4], // Пн
      [3, 4, 5, 5, 2, 5, 7, 8, 9, 8, 5], // Вт
      [2, 4, 6, 6, 3, 6, 8, 9, 8, 6, 3], // Ср
      [3, 5, 6, 7, 4, 7, 9, 10, 9, 7, 4], // Чт
      [5, 7, 8, 9, 5, 9, 10, 10, 10, 9, 6], // Пт
      [7, 9, 10, 10, 6, 10, 10, 9, 8, 6, 4], // Сб
      [4, 6, 8, 8, 4, 7, 8, 7, 6, 4, 2], // Вс
    ],
  };
}

export async function computeAnalytics(params: {
  from: Date;
  to: Date;
  barberId?: string;
}): Promise<AnalyticsSummary> {
  if (!process.env.DATABASE_URL) {
    return getMockAnalytics();
  }

  const bookings = await prisma.booking.findMany({
    where: {
      startsAt: { gte: params.from, lte: params.to },
      barberId: params.barberId || undefined,
    },
    include: {
      service: { select: { name: true } },
      barber: { select: { id: true, name: true } },
    },
  });

  const totalBookings = bookings.length;
  if (totalBookings === 0) {
    return getMockAnalytics();
  }

  let actualRevenue = 0;
  let forecastRevenue = 0;
  let cancelledCount = 0;
  let noShowCount = 0;

  const serviceMap = new Map<string, { name: string; count: number; revenue: number }>();
  const barberMap = new Map<string, { name: string; minutes: number; revenue: number; bookings: number }>();
  const clientCounts = new Map<string, number>();
  const heatmap: number[][] = Array.from({ length: 7 }, () => Array(11).fill(0));

  for (const b of bookings) {
    if (b.status === BookingStatus.COMPLETED) {
      actualRevenue += b.price;
    } else if (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.PENDING) {
      forecastRevenue += b.price;
    } else if (b.status === BookingStatus.CANCELLED) {
      cancelledCount++;
    } else if (b.status === BookingStatus.NO_SHOW) {
      noShowCount++;
    }

    if (b.status !== BookingStatus.CANCELLED) {
      const sEntry = serviceMap.get(b.serviceId) ?? { name: b.service.name, count: 0, revenue: 0 };
      sEntry.count++;
      sEntry.revenue += b.price;
      serviceMap.set(b.serviceId, sEntry);

      const brEntry = barberMap.get(b.barberId) ?? { name: b.barber.name, minutes: 0, revenue: 0, bookings: 0 };
      brEntry.minutes += b.durationMinutes;
      brEntry.revenue += b.price;
      brEntry.bookings++;
      barberMap.set(b.barberId, brEntry);

      clientCounts.set(b.clientId, (clientCounts.get(b.clientId) ?? 0) + 1);

      const local = new Date(b.startsAt.getTime() + SHOP_UTC_OFFSET_MINUTES * 60 * 1000);
      const dayIdx = (local.getUTCDay() + 6) % 7; // 0 = Пн .. 6 = Вс
      const hourIdx = local.getUTCHours() - 10;
      if (hourIdx >= 0 && hourIdx < 11) {
        heatmap[dayIdx][hourIdx] += 1;
      }
    }
  }

  const totalClients = clientCounts.size;
  const returningClients = Array.from(clientCounts.values()).filter((c) => c >= 2).length;
  const daysSpan = Math.max(1, Math.ceil((params.to.getTime() - params.from.getTime()) / (24 * 60 * 60 * 1000)));
  const availableMinutesPerBarber = daysSpan * 10 * 60; // ~10 рабочих часов в день

  const barberUtilization = Array.from(barberMap.values()).map((entry) => ({
    name: entry.name,
    utilization: Math.min(100, Math.round((entry.minutes / availableMinutesPerBarber) * 1000) / 10),
    revenue: entry.revenue,
    bookings: entry.bookings,
  }));

  const averageUtilization =
    barberUtilization.length > 0
      ? Math.round((barberUtilization.reduce((a, b) => a + b.utilization, 0) / barberUtilization.length) * 10) / 10
      : 0;

  return {
    totalBookings,
    actualRevenue,
    forecastRevenue,
    cancelledCount,
    cancelledRate: Math.round((cancelledCount / totalBookings) * 1000) / 10,
    noShowCount,
    noShowRate: Math.round((noShowCount / totalBookings) * 1000) / 10,
    returningClientsRate: totalClients > 0 ? Math.round((returningClients / totalClients) * 1000) / 10 : 0,
    averageUtilization,
    topServices: Array.from(serviceMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    barberUtilization,
    heatmap,
  };
}
