import { HasilStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 5: Hasil Rencana Investasi & Ekspor PDF",
  description:
    "Lihat grafik pertumbuhan portofolio, proyeksi tahunan, checklist evaluasi berkala, serta unduh laporan PDF 10 halaman dari tracves.",
  alternates: {
    canonical: "/kalkulator/hasil",
  },
  openGraph: {
    title: "Langkah 5: Hasil Rencana Investasi & PDF | tracves",
    description:
      "Ringkasan akhir rencana investasi lengkap dengan proyeksi normal vs stress test dan laporan PDF 10 halaman.",
    url: "https://www.whunder.space/kalkulator/hasil",
  },
};

export default function HasilRoutePage() {
  return <HasilStepView />;
}
