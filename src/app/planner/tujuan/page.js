import { TujuanStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 1: Tujuan Investasi & Jadwal Evaluasi",
  description:
    "Tentukan target dana investasi, modal awal, jangka waktu, asumsi inflasi, dan jadwal evaluasi berkala di tracves v1.1.0.",
  alternates: {
    canonical: "/planner/tujuan",
  },
  openGraph: {
    title: "Langkah 1: Tujuan Investasi | tracves",
    description:
      "Hitung target dana masa depan setelah inflasi serta pilih frekuensi evaluasi mingguan hingga tahunan.",
    url: "https://www.whunder.space/planner/tujuan",
  },
};

export default function TujuanRoutePage() {
  return <TujuanStepView />;
}
