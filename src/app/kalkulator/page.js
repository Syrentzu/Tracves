import CalculatorRedirectView from "@/components/CalculatorRedirectView";

export const metadata = {
  title: "Kalkulator Rencana Investasi 5 Langkah",
  description:
    "Simulasi perencanaan investasi 5 langkah terstruktur: penentuan tujuan, profil risiko, uji stress test, pemilihan produk, dan ekspor laporan PDF.",
  alternates: {
    canonical: "/kalkulator/tujuan",
  },
  openGraph: {
    title: "Kalkulator Rencana Investasi | tracves",
    description:
      "Hitung kebutuhan setoran bulanan dan uji ketahanan rencana investasi Anda dalam 5 langkah terstruktur.",
    url: "https://www.whunder.space/kalkulator",
  },
};

export default function KalkulatorIndexPage() {
  return <CalculatorRedirectView />;
}
