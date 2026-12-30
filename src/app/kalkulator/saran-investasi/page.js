import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner Produk OJK",
  description: "Mengalihkan rute lama /kalkulator/saran-investasi ke /planner/saran-investasi di tracves.",
  alternates: { canonical: "/planner/saran-investasi" },
};

export default function KalkulatorSaranInvestasiRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/saran-investasi"
      title="Mengalihkan ke Katalog Produk OJK..."
      ctaLabel="Buka Menu 4 (Produk OJK)"
    />
  );
}
