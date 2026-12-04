import "./globals.css";
import { InvestmentProvider } from "@/context/InvestmentContext";
import AppShell from "@/components/AppShell";

export const metadata = {
  metadataBase: new URL("https://www.whunder.space"),
  title: {
    default: "tracves v0.5.1 — Perencana Investasi Pintar & Edukasi Keuangan",
    template: "%s | tracves",
  },
  description:
    "Aplikasi perencana investasi 5 langkah & pusat edukasi interaktif tracves v0.5.1 untuk menentukan target dana berbasis inflasi, profil risiko, simulasi stress test, pemilihan produk resmi berizin OJK/Kemenkeu, dan laporan PDF 5 halaman.",
  alternates: {
    canonical: "/home",
  },
  openGraph: {
    type: "website",
    siteName: "tracves — Perencana Investasi Pintar",
    title: "tracves v0.5.1 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
    url: "https://www.whunder.space/home",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "tracves v0.5.1 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-gray-50 text-[#1F1F23] font-sans antialiased">
        <InvestmentProvider>
          <AppShell>{children}</AppShell>
        </InvestmentProvider>
      </body>
    </html>
  );
}
