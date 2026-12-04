import "./globals.css";

export const metadata = {
  title: "tracves v0.4.0 — Perencana Investasi Pintar & Edukasi Keuangan",
  description:
    "Aplikasi perencana investasi 5 langkah & pusat edukasi interaktif tracves v0.4.0 untuk menentukan target dana berbasis inflasi, profil risiko, simulasi stress test, pemilihan produk resmi Indonesia, dan laporan PDF 5 halaman.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-stone-50 text-stone-800 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
