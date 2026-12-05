import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Planner Rencana Investasi 5 Langkah",
  description:
    "Simulasi perencanaan investasi 5 langkah terstruktur: penentuan tujuan, profil risiko, uji stress test, pemilihan produk, dan ekspor laporan PDF v1.1.0.",
  alternates: {
    canonical: "/planner/tujuan",
  },
  openGraph: {
    title: "Planner Rencana Investasi | tracves",
    description:
      "Hitung kebutuhan setoran bulanan dan uji ketahanan rencana investasi Anda dalam 5 langkah terstruktur.",
    url: "https://www.whunder.space/planner",
  },
};

export default function PlannerIndexPage() {
  return <CalculatorRedirectView />;
}
