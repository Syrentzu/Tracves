import "./globals.css";
import { InvestmentProvider } from "@/context/InvestmentContext";
import AppShell from "@/components/AppShell";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL("https://www.whunder.space"),
  title: {
    default: "tracves v0.5.2 — Perencana Investasi Pintar & Edukasi Keuangan",
    template: "%s | tracves",
  },
  description:
    "Aplikasi perencana investasi 5 langkah & pusat edukasi interaktif tracves v0.5.2 untuk menentukan target dana berbasis inflasi, profil risiko, simulasi stress test, pemilihan produk resmi berizin OJK/Kemenkeu, dan laporan PDF 5 halaman.",
  alternates: {
    canonical: "/home",
  },
  openGraph: {
    type: "website",
    siteName: "tracves — Perencana Investasi Pintar",
    title: "tracves v0.5.2 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
    url: "https://www.whunder.space/home",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "tracves v0.5.2 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="overflow-x-hidden max-w-full">
      <body className="min-h-screen overflow-x-hidden max-w-full bg-[#F6F7F5] text-[#18181B] font-sans antialiased">
        <InvestmentProvider>
          <AppShell>{children}</AppShell>
        </InvestmentProvider>
      </body>
    </html>
  );
}
