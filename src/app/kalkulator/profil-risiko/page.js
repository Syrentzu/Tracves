import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Mengalihkan ke Planner Profil Risiko",
  description: "Mengalihkan rute lama /kalkulator/profil-risiko ke /planner/profil-risiko di tracves.",
  alternates: { canonical: "/planner/profil-risiko" },
};

export default function KalkulatorProfilRisikoRedirectPage() {
  return (
    <CalculatorRedirectView
      targetPath="/planner/profil-risiko"
      title="Mengalihkan ke Profil & Risiko..."
      ctaLabel="Buka Menu 2 (Profil & Risiko)"
    />
  );
}
