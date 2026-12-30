import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner Hasil & PDF",
  description: "Mengalihkan rute lama /kalkulator/hasil ke /planner/hasil di tracves.",
  alternates: { canonical: "/planner/hasil" },
};

export default function KalkulatorHasilRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/hasil"
      title="Mengalihkan ke Laporan Master & PDF 7 Hal..."
      ctaLabel="Buka Menu 5 (Hasil & PDF)"
    />
  );
}
