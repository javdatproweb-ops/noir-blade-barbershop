import { MiniAppClient } from "@/components/tg/MiniAppClient";
import { MOCK_BARBERS, MOCK_SERVICES } from "@/lib/mock-data";

export const metadata = {
  title: "Запись — NOIR BLADE Mini App",
};

export default function TelegramMiniAppPage() {
  return <MiniAppClient services={MOCK_SERVICES} barbers={MOCK_BARBERS} />;
}
