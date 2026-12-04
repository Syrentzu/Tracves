import "./globals.css";
import { InvestmentProvider } from "@/context/InvestmentContext";
import { RateLimitProvider } from "@/context/RateLimitContext";
import AppShell from "@/components/AppShell";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL("https://www.whunder.space"),
  title: {
    default: "tracves v0.5.5 — Perencana Investasi Pintar & Edukasi Keuangan",
    template: "%s | tracves",
  },
  description:
    "Aplikasi perencana investasi 5 menu terhubung & pusat edukasi interaktif tracves v0.5.5 dengan strict rate limiter & hard lock system untuk menentukan target dana, profil risiko 8 pertanyaan, stress test, katalog OJK, dan PDF 10 halaman.",
  alternates: {
    canonical: "/home",
  },
  openGraph: {
    type: "website",
    siteName: "tracves — Perencana Investasi Pintar",
    title: "tracves v0.5.5 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko 3 dimensi, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
    url: "https://www.whunder.space/home",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "tracves v0.5.5 — Perencana Investasi Pintar & Edukasi Keuangan",
    description:
      "Simulasikan target dana berbasis inflasi, profil risiko 3 dimensi, stress test, dan pemilihan produk investasi resmi Indonesia secara 100% client-side dan gratis.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="overflow-x-hidden max-w-full">
      <body className="min-h-screen overflow-x-hidden max-w-full bg-[#F4F9F9] text-[#1E293B] font-sans antialiased">
        <RateLimitProvider>
          <InvestmentProvider>
            <AppShell>{children}</AppShell>
          </InvestmentProvider>
        </RateLimitProvider>
      </body>
    </html>
  );
}
