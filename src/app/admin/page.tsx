import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getMockAnalytics } from "@/lib/analytics";
import { MOCK_BARBERS, MOCK_REVIEWS, MOCK_SERVICES } from "@/lib/mock-data";

export const metadata = {
  title: "Админ-панель — NOIR BLADE",
};

export default function AdminPage() {
  const analytics = getMockAnalytics();
  return (
    <AdminDashboard
      analytics={analytics}
      barbers={MOCK_BARBERS}
      services={MOCK_SERVICES}
      reviews={MOCK_REVIEWS}
    />
  );
}
