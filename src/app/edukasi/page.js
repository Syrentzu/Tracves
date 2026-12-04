import EducationPage from "@/components/EducationPage";

export const metadata = {
  title: "Edukasi Investasi — Konsep Dasar & 9 Instrumen Resmi Indonesia",
  description:
    "Panduan interaktif mengenai inflasi, compounding effect, strategi DCA, serta perbandingan 9 instrumen investasi resmi Indonesia beserta pajak dan risikonya.",
  alternates: {
    canonical: "/edukasi",
  },
  openGraph: {
    title: "Edukasi Investasi | tracves",
    description:
      "Pahami cara kerja keuntungan, risiko, pajak, dan profil kecocokan dari RDPU, RDPT, Saham, SBN Ritel, Deposito, Obligasi, hingga Emas.",
    url: "https://www.whunder.space/edukasi",
  },
};

export default function EdukasiRoutePage() {
  return <EducationPage />;
}
