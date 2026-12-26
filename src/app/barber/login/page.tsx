import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Вход для мастера — NOIR BLADE",
};

export default function BarberLoginPage() {
  return (
    <LoginForm
      title="Кабинет мастера"
      subtitle="Личное расписание, клиенты и портфолио"
      redirectTo="/barber"
      demoHint="Seed: aziz / Barber123!"
    />
  );
}
