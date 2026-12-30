import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner",
  description: "Mengalihkan rute lama /kalkulator ke /planner di tracves.",
  alternates: { canonical: "/planner/tujuan" },
};

export default function KalkulatorRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/tujuan"
      title="Mengalihkan ke Planner Investasi..."
      ctaLabel="Buka Planner"
    />
  );
}
