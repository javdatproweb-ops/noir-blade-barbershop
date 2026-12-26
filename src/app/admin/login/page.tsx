import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Вход в админ-панель — NOIR BLADE",
};

export default function AdminLoginPage() {
  return (
    <LoginForm
      title="Админ-панель"
      subtitle="NOIR BLADE Control Center"
      redirectTo="/admin"
      demoHint="Seed: admin / Admin123!"
    />
  );
}
