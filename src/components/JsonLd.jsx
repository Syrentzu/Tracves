/**
 * Komponen Server/Client-safe untuk menyematkan Schema.org JSON-LD
 * guna meningkatkan visibilitas SEO mesin pencari pada https://www.whunder.space.
 */
export function JsonLd({ data }) {
  if (!data || typeof data !== "object") return null;

  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

export const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.whunder.space/#website",
      url: "https://www.whunder.space/home",
      name: "tracves — Perencana Investasi Pintar",
      inLanguage: "id-ID",
      description:
        "Alat bantu perencanaan investasi 5 langkah dan edukasi instrumen keuangan Indonesia berbasis client-side.",
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.whunder.space/home#webapp",
      url: "https://www.whunder.space/home",
      name: "tracves — Perencana Investasi Pintar",
      applicationCategory: "FinanceApplication",
      operatingSystem: "All",
      browserRequirements: "Requires JavaScript",
      inLanguage: "id-ID",
      description:
        "Kalkulator perencana investasi 5 menu terhubung 100% client-side untuk menghitung target dana setelah inflasi, kuesioner 8 pertanyaan profil risiko, simulasi stress test, katalog produk OJK, dan laporan PDF 10 halaman.",
      featureList: [
        "Perhitungan Target Dana Masa Depan (Future Value) berbasis inflasi",
        "7 Pilihan Jadwal Evaluasi Berkala (Mingguan hingga Tahunan)",
        "Kuesioner Profil Risiko 8 Pertanyaan & 3 Dimensi",
        "Simulasi Skenario Normal vs Stress Test Lanjutan",
        "Katalog Produk OJK Resmi Indonesia dengan Mix Portofolio & Head-to-Head Compare",
        "Ekspor Laporan Rencana Investasi Master PDF 10 Halaman",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "IDR",
      },
      publisher: {
        "@type": "Organization",
        name: "tracves",
        url: "https://www.whunder.space",
      },
    },
  ],
};

export const EDUKASI_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Beranda",
          item: "https://www.whunder.space/home",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Edukasi Investasi",
          item: "https://www.whunder.space/edukasi",
        },
      ],
    },
    {
      "@type": "WebPage",
      "@id": "https://www.whunder.space/edukasi#webpage",
      url: "https://www.whunder.space/edukasi",
      name: "Pusat Edukasi Investasi — Konsep Dasar & 9 Instrumen Resmi Indonesia | tracves",
      inLanguage: "id-ID",
      description:
        "Panduan lengkap mengenai inflasi vs daya beli, high risk-high return, compounding effect, diversifikasi, strategi DCA, serta 9 jenis instrumen investasi di Indonesia.",
      isPartOf: {
        "@id": "https://www.whunder.space/#website",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Mengapa inflasi harus diperhitungkan dalam target investasi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Inflasi menurunkan daya beli uang dari waktu ke waktu (rata-rata 3% hingga 4% per tahun di Indonesia). Menghitung target Future Value setelah inflasi memastikan dana yang terkumpul di masa depan tetap mencukupi kebutuhan sebenarnya.",
          },
        },
        {
          "@type": "Question",
          name: "Apa instrumen investasi yang cocok untuk profil risiko Konservatif, Moderat, dan Agresif?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Profil Konservatif cocok pada Reksa Dana Pasar Uang (RDPU), Deposito Berjangka, dan SBN Ritel. Profil Moderat cocok pada Reksa Dana Pendapatan Tetap, Reksa Dana Campuran, Obligasi, dan Emas. Profil Agresif jangka panjang dapat memaksimalkan Reksa Dana Saham/Indeks maupun Saham Blue Chip & Growth.",
          },
        },
        {
          "@type": "Question",
          name: "Apa itu strategi Dollar Cost Averaging (DCA)?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Dollar Cost Averaging (DCA) adalah strategi menyetor dana investasi dalam nominal tetap secara berkala (mingguan, dua mingguan, atau bulanan) tanpa menunggu waktu pasar terbaik agar lebih disiplin dan terhindar dari keputusan emosional.",
          },
        },
      ],
    },
  ],
};
