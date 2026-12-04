import HomePage from "@/components/HomePage";

export const metadata = {
  title: "Beranda — Perencana Investasi Pintar Client-Side",
  description:
    "Mulai rencanakan target investasi berbasis inflasi, profil risiko, simulasi stress test, dan panduan instrumen investasi Indonesia di tracves.",
  alternates: {
    canonical: "/home",
  },
  openGraph: {
    title: "tracves — Beranda Perencana Investasi Pintar",
    description:
      "Pelajari instrumen investasi Indonesia dan hitung rencana keuangan Anda dalam 5 langkah terstruktur secara 100% client-side.",
    url: "https://www.whunder.space/home",
  },
};

export default function HomeRoutePage() {
  return <HomePage />;
}
