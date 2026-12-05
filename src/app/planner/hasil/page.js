import { HasilStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 5: Laporan Master & Ekspor PDF 10 Halaman",
  description:
    "Lihat dashboard Bento Grid, tabel proyeksi riil tahunan, checklist evaluasi berkala, serta unduh laporan PDF 10 halaman dari tracves v1.1.0.",
  alternates: {
    canonical: "/planner/hasil",
  },
  openGraph: {
    title: "Langkah 5: Laporan Master & PDF | tracves",
    description:
      "Ringkasan akhir rencana investasi lengkap dengan proyeksi normal vs stress test dan laporan PDF 10 halaman.",
    url: "https://www.whunder.space/planner/hasil",
  },
};

export default function HasilRoutePage() {
  return <HasilStepView />;
}
