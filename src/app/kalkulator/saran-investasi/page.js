import { SaranInvestasiStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 4: Saran & Pemilihan Produk Investasi",
  description:
    "Bandingkan rekomendasi produk investasi resmi di Indonesia lengkap dengan aplikasi, pajak, minimal modal, masa pencairan, serta syarat ketentuan.",
  alternates: {
    canonical: "/kalkulator/saran-investasi",
  },
  openGraph: {
    title: "Langkah 4: Saran & Pemilihan Produk Investasi | tracves",
    description:
      "Pilih produk investasi sesuai profil risiko Anda lengkap dengan rincian platform, biaya, dan likuiditas.",
    url: "https://www.whunder.space/kalkulator/saran-investasi",
  },
};

export default function SaranInvestasiRoutePage() {
  return <SaranInvestasiStepView />;
}
