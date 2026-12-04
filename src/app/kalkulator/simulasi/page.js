import { SimulasiStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 3: Simulasi Skenario & Stress Test",
  description:
    "Uji ketahanan rencana investasi Anda terhadap skenario penurunan imbal hasil dan lonjakan inflasi sebelum memilih produk.",
  alternates: {
    canonical: "/kalkulator/simulasi",
  },
  openGraph: {
    title: "Langkah 3: Simulasi & Stress Test | tracves",
    description:
      "Bandingkan skenario normal dan skenario pesimis untuk mengukur ketahanan rencana investasi Anda.",
    url: "https://www.whunder.space/kalkulator/simulasi",
  },
};

export default function SimulasiRoutePage() {
  return <SimulasiStepView />;
}
