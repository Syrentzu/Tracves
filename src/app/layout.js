import "./globals.css";

export const metadata = {
  title: "tracves v0.3.0 — Perencana Investasi Pintar & Edukasi Keuangan",
  description:
    "Aplikasi perencana investasi 5 langkah & pusat edukasi interaktif tracves untuk menentukan target dana berbasis inflasi, profil risiko, simulasi stress test, pemilihan produk resmi Indonesia, dan laporan PDF.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
