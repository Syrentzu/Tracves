import "./globals.css";

export const metadata = {
  title: "tracves — Perencana Investasi Pintar",
  description:
    "Aplikasi perencana investasi interaktif tracves untuk menentukan target dana berbasis inflasi, profil risiko, rekomendasi instrumen Indonesia, dan simulasi stress test.",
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
