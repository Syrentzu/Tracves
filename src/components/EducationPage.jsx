"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  TrendingUp,
  Scale,
  Sparkles,
  PieChart,
  Repeat,
  Shield,
  Coins,
  Building2,
  Landmark,
  Layers,
  BarChart3,
  Award,
  ArrowRight,
  CheckCircle2,
  Search,
  Wallet,
  Clock,
  Receipt,
} from "lucide-react";
import EducationFaqAccordion from "@/components/EducationFaqAccordion";

const FUNDAMENTAL_CONCEPTS = [
  {
    id: "inflasi",
    title: "Inflasi vs Daya Beli",
    subtitle: "Mengapa uang tunai yang diam perlahan menyusut nilainya",
    icon: TrendingUp,
    highlight: "Inflasi rata-rata Indonesia: 3% – 4% per tahun",
    summary:
      "Inflasi adalah kenaikan harga barang dan jasa secara umum dari waktu ke waktu. Jika uang hanya disimpan di tabungan biasa dengan bunga di bawah inflasi, daya beli uang Anda berkurang setiap tahun.",
    example:
      "Ilustrasi: Barang senilai Rp 100.000.000 hari ini, dengan asumsi inflasi 4% per tahun, akan membutuhkan Rp 148.024.428 untuk dibeli 10 tahun mendatang. Investasi bertujuan memastikan pertumbuhan dana melebihi laju inflasi (Return Riil positif).",
    keyTakeaway:
      "Selalu hitung target dana masa depan (Future Value) setelah inflasi agar dana yang terkumpul nanti benar-benar cukup.",
  },
  {
    id: "risk-return",
    title: "Hubungan High Risk – High Return",
    subtitle: "Semakin tinggi potensi imbal hasil, semakin besar fluktuasinya",
    icon: Scale,
    highlight: "Return optimal harus selaras dengan horizon waktu",
    summary:
      "Dalam dunia keuangan, tidak ada instrumen berimbal hasil sangat tinggi yang sepenuhnya bebas risiko. Instrumen stabil seperti Pasar Uang menawarkan return moderat dengan risiko minimal, sedangkan Saham menawarkan potensi pertumbuhan tinggi namun nilainya bisa turun tajam dalam jangka pendek.",
    example:
      "Ilustrasi: Jika dana akan dipakai 1 tahun lagi (misal DP rumah mendesak), memilih saham sangat berisiko karena pasar bisa terkoreksi tepat saat dana dibutuhkan. Sebaliknya, untuk dana pensiun 15 tahun lagi, porsi saham membantu mengalahkan inflasi.",
    keyTakeaway:
      "Waspadai tawaran investasi yang menjanjikan imbal hasil tinggi dan pasti tanpa risiko — itu ciri utama investasi bodong.",
  },
  {
    id: "compounding",
    title: "Compounding Effect (Efek Bunga Majemuk)",
    subtitle: "Keuntungan menghasilkan keuntungan baru secara eksponensial",
    icon: Sparkles,
    highlight: "Waktu adalah bahan bakar utama compounding",
    summary:
      "Compounding terjadi ketika imbal hasil (bunga, kupon, atau dividen) yang Anda peroleh tidak diambil, melainkan diinvestasikan kembali sehingga ikut menghasilkan imbal hasil pada periode berikutnya.",
    example:
      "Ilustrasi: Menyetor Rp 1.500.000/bulan selama 20 tahun dengan return bersih 10%/tahun menghasilkan total pokok Rp 360 juta, namun nilai akhirnya dapat mencapai sekitar Rp 1,08 miliar — lebih dari dua pertiganya berasal dari efek compounding.",
    keyTakeaway:
      "Memulai lebih awal dengan nominal kecil jauh lebih efektif daripada menunda hingga memiliki modal besar.",
  },
  {
    id: "diversifikasi",
    title: "Diversifikasi Portofolio",
    subtitle: "Jangan menaruh seluruh telur dalam satu keranjang",
    icon: PieChart,
    highlight: "Sebar aset sesuai profil risiko & tujuan",
    summary:
      "Diversifikasi berarti membagi modal ke beberapa kelas aset berbeda (misalnya pasar uang, obligasi/SBN, saham, dan emas) yang tidak bergerak serempak saat kondisi ekonomi berubah.",
    example:
      "Ilustrasi: Ketika pasar saham terkoreksi karena ketidakpastian global, harga obligasi atau emas seringkali tetap bertahan atau justru menguat, sehingga total portofolio Anda tidak jatuh terlalu dalam.",
    keyTakeaway:
      "Sesuaikan bobot diversifikasi dengan hasil Kuesioner Profil Risiko Anda (Konservatif, Moderat, atau Agresif).",
  },
  {
    id: "dca",
    title: "Strategi Dollar Cost Averaging (DCA)",
    subtitle: "Investasi rutin nominal tetap tanpa menebak waktu pasar",
    icon: Repeat,
    highlight: "Disiplin rutin mengalahkan market timing",
    summary:
      "Dollar Cost Averaging (DCA) adalah strategi menyetor dana dalam jumlah yang sama secara berkala (mingguan, dua mingguan, atau bulanan) tanpa mempedulikan harga pasar sedang naik atau turun.",
    example:
      "Ilustrasi: Dengan setor tetap Rp 1.000.000/bulan di Reksa Dana Indeks, saat harga unit turun Anda otomatis mendapat lebih banyak unit penyertaan, dan saat harga naik nilai seluruh unit Anda ikut terangkat.",
    keyTakeaway:
      "Gunakan jadwal evaluasi rutin (1 minggu, 2 minggu, atau 1 bulan sekali) agar strategi DCA berjalan otomatis dan bebas emosi.",
  },
];

const INSTRUMENT_GUIDES = [
  {
    id: "edu-rdpu",
    name: "Reksa Dana Pasar Uang (RDPU)",
    shortTag: "Reksa Dana",
    riskProfile: "Konservatif",
    riskLevel: "Sangat Rendah",
    icon: Wallet,
    estimatedReturn: "4,5% – 6,0% / tahun (bersih)",
    minCapital: "Mulai Rp 10.000",
    liquidity: "T+1 s.d. T+2 hari bursa",
    platforms: "Bibit, Bareksa, Makmur, Tanamduit",
    definition:
      "Wadah investasi kolektif yang dikelola Manajer Investasi dengan 100% aset ditempatkan pada instrumen pasar uang seperti deposito perbankan dan surat utang jatuh tempo di bawah 1 tahun.",
    profitMechanism:
      "Keuntungan berasal dari kenaikan Nilai Aktiva Bersih (NAB/unit) secara harian dan stabil yang bersumber dari bunga deposito serta kupon obligasi jangka pendek di dalam portofolio.",
    taxRule:
      "0% (Bukan Objek Pajak PPh) berdasarkan UU PPh Indonesia. Imbal hasil yang Anda cairkan sudah bersih tanpa potongan pajak lagi, cukup dilaporkan pada kolom harta SPT Tahunan.",
    suitableFor:
      "Profil Konservatif — sangat ideal untuk Dana Darurat, tabungan jangka pendek (<2 tahun), atau tempat parkir dana sambil menunggu peluang investasi lain.",
  },
  {
    id: "edu-rdpt",
    name: "Reksa Dana Pendapatan Tetap (RDPT)",
    shortTag: "Reksa Dana",
    riskProfile: "Moderat",
    riskLevel: "Rendah – Menengah",
    icon: Landmark,
    estimatedReturn: "6,0% – 8,5% / tahun (bersih)",
    minCapital: "Mulai Rp 10.000 – Rp 100.000",
    liquidity: "T+2 s.d. T+4 hari bursa",
    platforms: "Bibit, Bareksa, Ajaib, IPOT",
    definition:
      "Reksa dana yang menempatkan minimal 80% dananya pada efek bersifat utang (obligasi pemerintah maupun obligasi korporasi berperingkat baik).",
    profitMechanism:
      "Keuntungan berasal dari akumulasi kupon obligasi yang diterima reksa dana serta potensi kenaikan harga obligasi (capital gain) ketika suku bunga acuan turun, yang tercermin dalam kenaikan NAB/unit.",
    taxRule:
      "0% (Bukan Objek Pajak PPh) bagi investor individu saat pencairan unit penyertaan reksa dana.",
    suitableFor:
      "Profil Moderat — cocok untuk tujuan keuangan jangka menengah (2–5 tahun) seperti dana pendidikan anak, renovasi rumah, atau persiapan DP properti.",
  },
  {
    id: "edu-campuran",
    name: "Reksa Dana Campuran",
    shortTag: "Reksa Dana",
    riskProfile: "Moderat",
    riskLevel: "Menengah",
    icon: Layers,
    estimatedReturn: "7,5% – 10,5% / tahun (bersih)",
    minCapital: "Mulai Rp 50.000 – Rp 100.000",
    liquidity: "T+2 s.d. T+5 hari bursa",
    platforms: "Bibit, Bareksa, Tanamduit, IPOT",
    definition:
      "Reksa dana fleksibel yang mengombinasikan saham, obligasi, dan instrumen pasar uang dalam satu produk dengan bobot masing-masing maksimal 79%.",
    profitMechanism:
      "Keuntungan dihasilkan dari kombinasi pertumbuhan harga saham (capital gain & dividen) sekaligus kestabilan kupon obligasi yang dikelola aktif oleh Manajer Investasi.",
    taxRule:
      "0% (Bukan Objek Pajak PPh) atas hasil pencairan unit bagi investor perorangan.",
    suitableFor:
      "Profil Moderat menuju Agresif — tepat untuk investor berhorizon 3–7 tahun yang menginginkan pertumbuhan lebih tinggi dari RDPT tanpa fluktuasi penuh pasar saham.",
  },
  {
    id: "edu-rdsaham",
    name: "Reksa Dana Saham / Indeks",
    shortTag: "Reksa Dana",
    riskProfile: "Agresif",
    riskLevel: "Tinggi",
    icon: BarChart3,
    estimatedReturn: "10,0% – 13,5% / tahun (jangka panjang)",
    minCapital: "Mulai Rp 10.000 – Rp 100.000",
    liquidity: "T+2 s.d. T+7 hari bursa",
    platforms: "Bibit, Bareksa, IPOT, Makmur",
    definition:
      "Reksa dana yang menempatkan minimal 80% asetnya pada efek ekuitas (saham) di Bursa Efek Indonesia, baik dikelola aktif oleh Manajer Investasi maupun mengikuti indeks seperti IDX30/LQ45.",
    profitMechanism:
      "Keuntungan berasal dari pertumbuhan jangka panjang nilai saham-saham di dalamnya (capital gain) dan pembagian dividen perusahaan yang otomatis direinvestasikan ke dalam NAB.",
    taxRule:
      "0% (Bukan Objek Pajak PPh) saat investor mencairkan unit reksa dana, berbeda dengan transaksi saham langsung.",
    suitableFor:
      "Profil Agresif — cocok untuk tujuan jangka panjang (>5 tahun) seperti dana pensiun atau dana kuliah anak bagi investor yang belum sempat menganalisis saham satuan.",
  },
  {
    id: "edu-deposito",
    name: "Deposito Berjangka Bank",
    shortTag: "Perbankan",
    riskProfile: "Konservatif",
    riskLevel: "Sangat Rendah",
    icon: Building2,
    estimatedReturn: "3,5% – 5,5% / tahun (kotor)",
    minCapital: "Mulai Rp 1.000.000 – Rp 10.000.000",
    liquidity: "Sesuai tenor (1–12 bulan); cair awal kena penalti",
    platforms: "myBCA/Blu, Livin' Mandiri, Bank Jago, SeaBank",
    definition:
      "Produk simpanan berjangka di bank dengan tingkat bunga tetap yang disepakati di awal dan hanya dapat dicairkan tanpa penalti saat tanggal jatuh tempo berakhir.",
    profitMechanism:
      "Keuntungan berasal dari bunga tetap (fixed interest) yang dibayarkan setiap bulan atau saat jatuh tempo sesuai nominal pokok dan jangka waktu tenor.",
    taxRule:
      "PPh Final sebesar 20% atas bunga deposito (berlaku untuk total simpanan di atas Rp 7.500.000), dipotong otomatis oleh bank. Simpanan dijamin LPS hingga Rp 2 miliar selama bunga <= ketentuan LPS.",
    suitableFor:
      "Profil Konservatif — ideal untuk dana parkir yang butuh kepastian nominal 100% dan tidak boleh berfluktuasi sama sekali dalam jangka pendek.",
  },
  {
    id: "edu-sbn",
    name: "Surat Berharga Negara (SBN Ritel: ORI, SBR, SR, ST)",
    shortTag: "Obligasi Negara",
    riskProfile: "Konservatif",
    riskLevel: "Sangat Rendah (Dijamin UU)",
    icon: Shield,
    estimatedReturn: "5,8% – 6,7% / tahun (kotor)",
    minCapital: "Mulai Rp 1.000.000",
    liquidity: "Pasar Sekunder (ORI/SR) / Early Redemption max 50% (SBR/ST)",
    platforms: "SBN Online Bank Persepsi, Bibit, Bareksa, Stockbit",
    definition:
      "Instrumen surat utang resmi negara yang diterbitkan Kementerian Keuangan RI khusus untuk warga negara Indonesia, terdiri dari versi konvensional (ORI/SBR) dan syariah (SR/ST).",
    profitMechanism:
      "Keuntungan berupa kupon (imbal hasil) rutin yang ditransfer langsung ke rekening setiap bulan, serta potensi capital gain jika seri tradable (ORI/SR) dijual di atas harga beli di pasar sekunder.",
    taxRule:
      "PPh Final atas kupon SBN hanya 10% (lebih rendah dibanding pajak bunga deposito 20%), dipotong otomatis sebelum kupon masuk ke rekening Anda.",
    suitableFor:
      "Profil Konservatif hingga Moderat — pilihan unggulan untuk pendapatan pasif bulanan yang aman dan dijamin negara 100%.",
  },
  {
    id: "edu-obkorp",
    name: "Obligasi Korporasi & Obligasi FR",
    shortTag: "Efek Utang",
    riskProfile: "Moderat",
    riskLevel: "Menengah",
    icon: Receipt,
    estimatedReturn: "6,5% – 9,0% / tahun (kotor)",
    minCapital: "Mulai Rp 1.000.000 (FR Ritel) – Rp 5.000.000+",
    liquidity: "T+2 hari bursa di pasar sekunder",
    platforms: "Bibit, Bareksa, Stockbit, Perusahaan Sekuritas",
    definition:
      "Surat utang jangka menengah-panjang yang diterbitkan oleh pemerintah seri Fixed Rate (FR) atau perusahaan swasta/BUMN (Obligasi Korporasi) dengan peringkat kredit tertentu (misal AA–AAA).",
    profitMechanism:
      "Keuntungan berasal dari pembayaran kupon tetap secara berkala (setiap 3 atau 6 bulan) serta potensi capital gain saat harga obligasi naik di pasar sekunder ketika suku bunga turun.",
    taxRule:
      "PPh Final sebesar 10% atas kupon maupun selisih jual (capital gain) bagi wajib pajak dalam negeri.",
    suitableFor:
      "Profil Moderat — cocok bagi investor yang ingin mengunci imbal hasil tetap jangka menengah-panjang serta memahami risiko kredit penerbit.",
  },
  {
    id: "edu-saham",
    name: "Saham (Blue Chip & Growth)",
    shortTag: "Ekuitas BEI",
    riskProfile: "Agresif",
    riskLevel: "Tinggi",
    icon: Award,
    estimatedReturn: "11,0% – 15,0%+ / tahun (jangka panjang)",
    minCapital: "Mulai Rp 100.000 (kelipatan 1 lot = 100 lembar)",
    liquidity: "T+2 hari bursa (Jam Bursa BEI)",
    platforms: "Stockbit, Ajaib, IPOT, Mirae Asset (M-Stock)",
    definition:
      "Bukti kepemilikan sah atas suatu perusahaan terbuka yang tercatat di Bursa Efek Indonesia. Saham Blue Chip adalah pemimpin pasar berfundamental kuat (seperti perbankan besar), sedangkan Growth berfokus pada ekspansi pendapatan cepat.",
    profitMechanism:
      "Dua sumber keuntungan utama: Capital Gain (selisih harga jual lebih tinggi dari harga beli) dan Dividen (pembagian laba bersih perusahaan kepada pemegang saham secara tahunan).",
    taxRule:
      "Penjualan saham di BEI dikenakan PPh Final 0,1% dari nilai bruto transaksi (+ fee broker). Dividen dalam negeri bebas PPh Final jika diinvestasikan kembali di Indonesia sesuai syarat UU HPP/Cipta Kerja.",
    suitableFor:
      "Profil Agresif — cocok untuk tujuan jangka panjang (>5 tahun) dan investor yang siap belajar membaca laporan keuangan serta menghadapi volatilitas harian.",
  },
  {
    id: "edu-emas",
    name: "Emas / Logam Mulia",
    shortTag: "Komoditas",
    riskProfile: "Moderat",
    riskLevel: "Menengah (Pelindung Nilai)",
    icon: Coins,
    estimatedReturn: "7,0% – 9,5% / tahun (historis jangka panjang)",
    minCapital: "Mulai Rp 10.000 (Digital) / ~Rp 1.500.000 (1 gram fisik)",
    liquidity: "Instan (Digital) / 1–2 hari kerja (Buyback Fisik)",
    platforms: "Pegadaian Digital, Brankas Antam, Pluang, Bareksa Emas",
    definition:
      "Logam mulia murni (kadar 99,99%) baik dalam bentuk batangan fisik bersertifikat maupun saldo emas digital yang disokong cadangan fisik.",
    profitMechanism:
      "Keuntungan murni berasal dari kenaikan harga emas jangka panjang (capital gain) seiring inflasi global dan dinamika nilai tukar Rupiah terhadap USD. Emas tidak menghasilkan bunga atau dividen rutin.",
    taxRule:
      "Pembelian emas batangan dikenakan PPh Pasal 22 sebesar 0,25% (dengan NPWP) hingga 0,45%–0,5% sesuai ketentuan PMK terkini yang dipungut oleh penjual resmi.",
    suitableFor:
      "Profil Konservatif hingga Moderat — sangat efektif sebagai lindung nilai (hedging) inflasi jangka panjang (>=3–5 tahun) dan penyeimbang portofolio saham.",
  },
];

const RISK_FILTER_TABS = [
  { id: "semua", label: "Semua Profil" },
  { id: "Konservatif", label: "Konservatif" },
  { id: "Moderat", label: "Moderat" },
  { id: "Agresif", label: "Agresif" },
];

export default function EducationPage() {
  const [sectionFilter, setSectionFilter] = useState("semua"); // "semua" | "konsep" | "instrumen"
  const [riskFilter, setRiskFilter] = useState("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstrumentId, setSelectedInstrumentId] = useState(
    INSTRUMENT_GUIDES[0].id
  );

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INSTRUMENT_GUIDES.filter((item) => {
      const matchesRisk =
        riskFilter === "semua" || item.riskProfile === riskFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.shortTag.toLowerCase().includes(q) ||
        item.suitableFor.toLowerCase().includes(q);
      return matchesRisk && matchesQuery;
    });
  }, [riskFilter, searchQuery]);

  const activeInstrument = useMemo(() => {
    return (
      filteredInstruments.find((item) => item.id === selectedInstrumentId) ||
      filteredInstruments[0] ||
      INSTRUMENT_GUIDES[0]
    );
  }, [filteredInstruments, selectedInstrumentId]);

  const showConcepts = sectionFilter === "semua" || sectionFilter === "konsep";
  const showInstruments =
    sectionFilter === "semua" || sectionFilter === "instrumen";
  const showFaq = sectionFilter === "semua" || sectionFilter === "faq";

  return (
    <div className="space-y-8">
      {/* Hero Banner Edukasi */}
      <section className="rounded-3xl border border-stone-200 bg-stone-800 p-6 sm:p-8 text-stone-50 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-700/90 px-4 py-1.5 text-base font-semibold text-white">
              <BookOpen className="h-4 w-4" />
              Pusat Edukasi Investasi tracves
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-50">
              Pahami Dasar Investasi &amp; Karakter Tiap Instrumen di Indonesia
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-stone-200">
              Pelajari bagaimana inflasi memengaruhi daya beli, cara kerja efek
              bunga majemuk, hingga perbandingan pajak, risiko, dan pencairan
              dari 9 instrumen investasi resmi sebelum menyusun rencana Anda.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/kalkulator"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-amber-700 px-6 py-4 text-base font-bold text-white shadow-sm transition hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              Buka Kalkulator Rencana
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Filter Kategori Materi */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/15 pt-5">
          {[
            { id: "semua", label: "Semua Materi (Konsep, Instrumen & FAQ)" },
            { id: "konsep", label: "Konsep Dasar Investasi (5 Topik)" },
            { id: "instrumen", label: "Jenis Instrumen Investasi (9 Produk)" },
            { id: "faq", label: "FAQ Investasi & Risiko (9 Topik)" },
          ].map((tab) => {
            const active = sectionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id)}
                className={`rounded-xl px-4 py-2.5 text-base font-bold transition cursor-pointer ${
                  active
                    ? "bg-stone-50 text-stone-900 shadow-xs"
                    : "border border-white/20 bg-white/10 text-stone-100 hover:bg-white/20"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bagian 1: Konsep Dasar Investasi */}
      {showConcepts && (
        <section className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-yellow-50 px-3.5 py-1 text-base font-bold text-amber-800">
                Bagian 1 · Fondasi Keuangan
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold text-stone-800 sm:text-3xl">
                5 Konsep Dasar Investasi yang Wajib Dipahami
              </h2>
            </div>
            <p className="text-base text-stone-600">
              Pilar utama sebelum memilih produk investasi apa pun
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FUNDAMENTAL_CONCEPTS.map((concept, index) => {
              const Icon = concept.icon;
              return (
                <article
                  key={concept.id}
                  className={`flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-100 p-6 shadow-xs transition hover:border-stone-300 ${
                    index === FUNDAMENTAL_CONCEPTS.length - 1
                      ? "md:col-span-2"
                      : ""
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-50 text-amber-700 border border-amber-200">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="text-xl font-extrabold text-stone-800">
                            {index + 1}. {concept.title}
                          </h3>
                          <p className="text-base font-medium text-stone-600">
                            {concept.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full border border-stone-300 bg-stone-50 px-3.5 py-1 text-base font-bold text-stone-700">
                        {concept.highlight}
                      </span>
                    </div>

                    <p className="text-base leading-relaxed text-stone-700">
                      {concept.summary}
                    </p>

                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-base leading-relaxed text-stone-700">
                      {concept.example}
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2.5 border-t border-stone-200 pt-4 text-base font-semibold text-amber-800">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <span>{concept.keyTakeaway}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Bagian 2: Penjelasan Lengkap 9 Jenis Instrumen Investasi */}
      {showInstruments && (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 border-t border-stone-200 pt-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-yellow-50 px-3.5 py-1 text-base font-bold text-amber-800">
                Bagian 2 · Ensiklopedia Produk Investasi
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold text-stone-800 sm:text-3xl">
                Panduan Lengkap 9 Jenis Instrumen Investasi
              </h2>
              <p className="mt-1 text-base text-stone-600">
                Klik salah satu instrumen atau filter berdasarkan profil risiko
                untuk membaca pengertian, cara kerja keuntungan, risiko, dan
                ketentuan pajaknya.
              </p>
            </div>
          </div>

          {/* Filter Profil Risiko & Kotak Pencarian */}
          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {RISK_FILTER_TABS.map((tab) => {
                const isActive = riskFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRiskFilter(tab.id)}
                    className={`rounded-xl border px-4 py-2 text-base font-bold transition cursor-pointer ${
                      isActive
                        ? "border-amber-700 bg-amber-700 text-white"
                        : "border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-200/70"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari instrumen (misal: SBN, Emas)..."
                aria-label="Cari instrumen investasi"
                className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pl-11 pr-4 text-base font-medium text-stone-800 placeholder:text-stone-400 focus:border-amber-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>
          </div>

          {filteredInstruments.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-stone-100 p-8 text-center">
              <p className="text-lg font-bold text-stone-800">
                Instrumen tidak ditemukan
              </p>
              <p className="mt-1 text-base text-stone-600">
                Coba ubah kata kunci pencarian atau pilih filter &ldquo;Semua
                Profil&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Daftar Pilihan Instrumen (Kiri 5/12) */}
              <div className="lg:col-span-5 space-y-3">
                {filteredInstruments.map((item) => {
                  const Icon = item.icon;
                  const isSelected = activeInstrument.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedInstrumentId(item.id)}
                      className={`w-full flex items-start justify-between gap-3 rounded-2xl border p-4 sm:p-5 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-amber-400 bg-yellow-50 ring-2 ring-amber-200 shadow-xs"
                          : "border-stone-200 bg-stone-100 hover:border-stone-300 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            isSelected
                              ? "border-amber-700 bg-amber-700 text-white"
                              : "border-stone-300 bg-stone-50 text-stone-700"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="text-lg font-extrabold text-stone-800">
                            {item.name}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-base">
                            <span className="font-semibold text-stone-600">
                              {item.shortTag}
                            </span>
                            <span className="text-stone-400">·</span>
                            <span
                              className={`font-bold ${
                                item.riskProfile === "Agresif"
                                  ? "text-orange-800"
                                  : item.riskProfile === "Moderat"
                                  ? "text-amber-800"
                                  : "text-stone-700"
                              }`}
                            >
                              Profil {item.riskProfile}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`mt-2 h-5 w-5 shrink-0 transition ${
                          isSelected ? "text-amber-700" : "text-stone-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Detail Lengkap Instrumen Terpilih (Kanan 7/12) */}
              <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-stone-100 p-6 sm:p-7 shadow-xs space-y-6">
                <div className="border-b border-stone-200 pb-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-amber-200 bg-yellow-50 px-3.5 py-1 text-base font-bold text-amber-800">
                      Profil {activeInstrument.riskProfile}
                    </span>
                    <span className="rounded-full border border-stone-300 bg-stone-50 px-3.5 py-1 text-base font-bold text-stone-700">
                      Risiko: {activeInstrument.riskLevel}
                    </span>
                  </div>
                  <h3 className="mt-3 text-2xl font-extrabold text-stone-800">
                    {activeInstrument.name}
                  </h3>
                  <p className="mt-1 text-base font-semibold text-stone-600">
                    Estimasi Return: {activeInstrument.estimatedReturn}
                  </p>
                </div>

                {/* Ringkasan Cepat 3 Metrik */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="flex items-center gap-1.5 text-base font-bold text-stone-600">
                      <Wallet className="h-4 w-4 text-amber-700" />
                      Minimal Modal
                    </div>
                    <div className="mt-1 text-base font-extrabold text-stone-800">
                      {activeInstrument.minCapital}
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="flex items-center gap-1.5 text-base font-bold text-stone-600">
                      <Clock className="h-4 w-4 text-amber-700" />
                      Pencairan
                    </div>
                    <div className="mt-1 text-base font-extrabold text-stone-800">
                      {activeInstrument.liquidity}
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                    <div className="flex items-center gap-1.5 text-base font-bold text-stone-600">
                      <Building2 className="h-4 w-4 text-amber-700" />
                      Platform Resmi
                    </div>
                    <div className="mt-1 text-base font-bold text-stone-800">
                      {activeInstrument.platforms}
                    </div>
                  </div>
                </div>

                {/* 5 Poin Penjelasan Wajib */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 sm:p-5">
                    <h4 className="text-lg font-extrabold text-stone-800">
                      1. Pengertian
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-stone-700">
                      {activeInstrument.definition}
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 sm:p-5">
                    <h4 className="text-lg font-extrabold text-stone-800">
                      2. Cara Kerja Keuntungan
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-stone-700">
                      {activeInstrument.profitMechanism}
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 sm:p-5">
                    <h4 className="text-lg font-extrabold text-stone-800">
                      3. Tingkat Risiko &amp; Hal yang Perlu Diperhatikan
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-stone-700">
                      Tingkat Risiko:{" "}
                      <strong className="text-stone-900">
                        {activeInstrument.riskLevel}
                      </strong>
                      . Selalu sesuaikan instrumen dengan jangka waktu tujuan
                      dan pastikan lembaga penyelenggara terdaftar resmi di OJK
                      atau BAPPEBTI.
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-yellow-50 p-4 sm:p-5">
                    <h4 className="text-lg font-extrabold text-amber-800">
                      4. Ketentuan Pajak di Indonesia
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-stone-800">
                      {activeInstrument.taxRule}
                    </p>
                  </div>

                  <div className="rounded-xl border border-stone-700 bg-stone-800 p-4 sm:p-5 text-stone-50">
                    <h4 className="text-lg font-extrabold text-amber-300">
                      5. Cocok untuk Profil Risiko Apa?
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-stone-100">
                      {activeInstrument.suitableFor}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Bagian 3: FAQ Accordion Interaktif */}
      {showFaq && <EducationFaqAccordion />}
    </div>
  );
}
