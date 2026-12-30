import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner Tujuan",
  description: "Mengalihkan rute lama /kalkulator/tujuan ke /planner/tujuan di tracves.",
  alternates: { canonical: "/planner/tujuan" },
};

export default function KalkulatorTujuanRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/tujuan"
      title="Mengalihkan ke Tujuan & Arus Kas..."
      ctaLabel="Buka Menu 1 (Tujuan & Arus Kas)"
    />
  );
}
