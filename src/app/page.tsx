import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { HomeClient } from "@/components/site/HomeClient";
import { MOCK_BARBERS, MOCK_REVIEWS, MOCK_SERVICES } from "@/lib/mock-data";

export default function HomePage() {
  const botUsername =
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot";

  return (
    <>
      <Header />
      <main>
        <HomeClient
          services={MOCK_SERVICES}
          barbers={MOCK_BARBERS}
          reviews={MOCK_REVIEWS}
          botUsername={botUsername}
        />
      </main>
      <Footer />
    </>
  );
}
