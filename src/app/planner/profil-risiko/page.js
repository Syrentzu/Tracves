import { ProfilRisikoStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 2: Kuesioner Profil Risiko Investor",
  description:
    "Jawab 8 pertanyaan kuesioner profil risiko untuk mengetahui kategori investor (Konservatif, Moderat, atau Agresif) beserta saran alokasi aset v1.0.2.",
  alternates: {
    canonical: "/planner/profil-risiko",
  },
  openGraph: {
    title: "Langkah 2: Kuesioner Profil Risiko | tracves",
    description:
      "Analisis toleransi risiko dan horizon investasi Anda dengan kuesioner 8 pertanyaan terstruktur.",
    url: "https://www.whunder.space/planner/profil-risiko",
  },
};

export default function ProfilRisikoRoutePage() {
  return <ProfilRisikoStepView />;
}
