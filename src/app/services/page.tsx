import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ServicesCatalog } from "@/components/site/ServicesCatalog";
import { MOCK_CATEGORIES, MOCK_SERVICES } from "@/lib/mock-data";

export const metadata = {
  title: "Услуги и цены — NOIR BLADE",
};

export default function ServicesPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#09090B] pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#C9A96E]">
              Меню барбершопа
            </p>
            <h1 className="font-display text-5xl sm:text-7xl text-white">
              Услуги и цены
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Каждая услуга включает консультацию по форме, мытьё головы, премиальную
              косметику и укладку. Нажмите «Записаться» для предвыбора услуги.
            </p>
          </div>
          <ServicesCatalog categories={MOCK_CATEGORIES} services={MOCK_SERVICES} />
        </div>
      </main>
      <Footer />
    </>
  );
}
