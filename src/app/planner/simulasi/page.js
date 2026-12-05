import { SimulasiStepView } from "@/components/CalculatorStepViews";

export const metadata = {
  title: "Langkah 3: Simulasi & Stress Test Rencana",
  description:
    "Bandingkan skenario optimis, normal, dan pesimis serta uji ketahanan market crash & jeda setoran di tracves v1.1.0.",
  alternates: {
    canonical: "/planner/simulasi",
  },
  openGraph: {
    title: "Langkah 3: Simulasi & Stress Test | tracves",
    description:
      "Simulasikan berbagai kondisi ekonomi ekstrem dan lihat rekomendasi mitigasi otomatis.",
    url: "https://www.whunder.space/planner/simulasi",
  },
};

export default function SimulasiRoutePage() {
  return <SimulasiStepView />;
}
