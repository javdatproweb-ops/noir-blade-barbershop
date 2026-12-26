import { BarberDashboard } from "@/components/barber/BarberDashboard";
import { MOCK_BARBERS, MOCK_REVIEWS } from "@/lib/mock-data";

export const metadata = {
  title: "Кабинет мастера — NOIR BLADE",
};

export default function BarberPage() {
  const barber = MOCK_BARBERS[0];
  const reviews = MOCK_REVIEWS.filter((r) => r.barberId === barber.id);
  return <BarberDashboard barber={barber} reviews={reviews} />;
}
