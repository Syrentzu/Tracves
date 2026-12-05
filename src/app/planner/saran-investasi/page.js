import { SaranInvestasiStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 4: Katalog & Saran Produk OJK",
  description:
    "Pilih instrumen resmi berizin OJK/Kemenkeu, bandingkan head-to-head 2 produk, dan buat mix portofolio 1-3 instrumen di tracves v1.1.0.",
  alternates: {
    canonical: "/planner/saran-investasi",
  },
  openGraph: {
    title: "Langkah 4: Produk OJK & Portofolio | tracves",
    description:
      "Filter instrumen reksa dana, SBN, obligasi, saham, emas, dan deposito sesuai profil risiko Anda.",
    url: "https://www.whunder.space/planner/saran-investasi",
  },
};

export default function SaranInvestasiRoutePage() {
  return <SaranInvestasiStepView />;
}
