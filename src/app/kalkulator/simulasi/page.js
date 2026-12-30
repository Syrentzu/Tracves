import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner Simulasi",
  description: "Mengalihkan rute lama /kalkulator/simulasi ke /planner/simulasi di tracves.",
  alternates: { canonical: "/planner/simulasi" },
};

export default function KalkulatorSimulasiRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/simulasi"
      title="Mengalihkan ke Simulasi & Stress Test..."
      ctaLabel="Buka Menu 3 (Simulasi & Stres)"
    />
  );
}
