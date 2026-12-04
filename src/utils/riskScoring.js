/**
 * Database pertanyaan profil risiko, logika skoring, kategori profil risiko,
 * 7 jadwal evaluasi berkala (mingguan hingga tahunan), serta opsi instrumen investasi pasar Indonesia.
 */

export const EVALUATION_SCHEDULES = [
  {
    id: "mingguan",
    label: "Seminggu 1x (Mingguan)",
    shortLabel: "1 Minggu 1x",
    intervalLabel: "Setiap 1 Minggu",
    description:
      "Cocok untuk membangun kebiasaan disiplin menyisihkan dana mingguan dan memantau arus kas ketat.",
    checklist: [
      "Pastikan alokasi dana investasi mingguan sudah dipisahkan dari rekening belanja harian.",
      "Cek status transaksi autodebet atau pembelian rutin minggu ini di aplikasi investasi.",
      "Catat pemasukan dan pengeluaran mingguan agar target tabungan investasi tidak terganggu.",
      "Hindari mengecek fluktuasi harga instrumen jangka panjang secara berlebihan agar tidak panik.",
    ],
  },
  {
    id: "dua-mingguan",
    label: "2 Minggu 1x (Bi-weekly)",
    shortLabel: "2 Minggu 1x",
    intervalLabel: "Setiap 2 Minggu",
    description:
      "Ideal bagi pekerja dengan pola gajian dua mingguan atau freelancer untuk eksekusi DCA bertahap.",
    checklist: [
      "Lakukan eksekusi setor rutin (Dollar Cost Averaging) setiap siklus 2 minggu sekali.",
      "Periksa mutasi Rekening Dana Nasabah (RDN) atau saldo portofolio agar tidak ada dana mengendap.",
      "Tinjau sisa anggaran kebutuhan pokok sebelum menyalurkan dana ke instrumen pilihan.",
      "Pastikan bukti transaksi dan catatan pembelian tersimpan rapi di aplikasi.",
    ],
  },
  {
    id: "tiga-mingguan",
    label: "3 Minggu 1x",
    shortLabel: "3 Minggu 1x",
    intervalLabel: "Setiap 3 Minggu",
    description:
      "Frekuensi menengah-pendek untuk memantau progres target dana tanpa terlalu sering membuka grafik harian.",
    checklist: [
      "Verifikasi seluruh jadwal transfer rutin selama 3 minggu terakhir berjalan sesuai rencana.",
      "Bandingkan posisi nilai portofolio dengan garis target pertumbuhan bulanan Anda.",
      "Cek apakah ada peluang top-up tambahan dari bonus, komisi, atau sisa anggaran rutin.",
      "Pastikan porsi dana darurat tunai tetap aman sebelum menambah alokasi aset berisiko.",
    ],
  },
  {
    id: "bulanan",
    label: "Bulanan (1 Bulan 1x)",
    shortLabel: "1 Bulan 1x",
    intervalLabel: "Setiap 1 Bulan",
    description:
      "Paling populer dan selaras dengan siklus gaji bulanan untuk menjaga konsistensi autodebet.",
    checklist: [
      "Pastikan setoran rutin bulanan sudah masuk sesuai nominal rencana tepat setelah tanggal gajian.",
      "Cek mutasi RDN / aplikasi investasi agar tidak ada transaksi gagal atau tertunda.",
      "Evaluasi rasio dana darurat dan arus kas rumah tangga sebelum alokasi bulan berikutnya.",
      "Catat nilai portofolio akhir bulan untuk memantau tren pertumbuhan tanpa panik.",
    ],
  },
  {
    id: "kuartalan",
    label: "Kuartalan (3 Bulan 1x)",
    shortLabel: "3 Bulan 1x",
    intervalLabel: "Setiap 3 Bulan",
    description:
      "Ideal untuk menyeimbangkan pemantauan kinerja portofolio dan ketenangan psikologis.",
    checklist: [
      "Bandingkan nilai portofolio aktual terhadap proyeksi target kuartalan.",
      "Periksa perubahan suku bunga acuan BI, inflasi terkini, atau kinerja manajer investasi.",
      "Lakukan rebalancing ringan jika komposisi aset menyimpang lebih dari 5% dari target.",
      "Pastikan tidak ada biaya admin tersembunyi atau perubahan aturan pajak/platform.",
    ],
  },
  {
    id: "semesteran",
    label: "Semesteran (6 Bulan 1x)",
    shortLabel: "6 Bulan 1x",
    intervalLabel: "Setiap 6 Bulan",
    description:
      "Seimbang untuk investor sibuk dengan horizon investasi menengah hingga panjang.",
    checklist: [
      "Evaluasi kinerja return bersih 6 bulan terakhir dibandingkan target tahunan dan inflasi.",
      "Lakukan rebalancing portofolio agar bobot aset kembali sesuai profil risiko Anda.",
      "Tinjau ulang apakah ada kenaikan penghasilan yang memungkinkan top-up setoran bulanan.",
      "Cek jatuh tempo SBN Ritel atau deposito jika perlu diperpanjang (rollover) atau dialihkan.",
    ],
  },
  {
    id: "tahunan",
    label: "Tahunan (12 Bulan 1x)",
    shortLabel: "12 Bulan 1x",
    intervalLabel: "Setiap 12 Bulan",
    description:
      "Terbaik untuk investasi jangka panjang agar terhindar dari noise pasar harian.",
    checklist: [
      "Hitung total imbal hasil bersih tahunan dan bandingkan dengan asumsi rencana awal.",
      "Sesuaikan target dana dengan tingkat inflasi aktual dan perubahan harga barang/properti.",
      "Evaluasi ulang profil risiko Anda seiring berkurangnya sisa jangka waktu investasi.",
      "Siapkan laporan aset tahunan untuk pelaporan SPT Tahunan Pajak Penghasilan.",
    ],
  },
];

export const RISK_QUESTIONS = [
  {
    id: "horizon",
    category: "Horizon Waktu",
    question:
      "Berapa lama Anda berencana membiarkan dana investasi ini berkembang sebelum dicairkan?",
    options: [
      {
        label:
          "Kurang dari 2 tahun — saya butuh kepastian dana dalam waktu dekat.",
        score: 1,
      },
      {
        label: "2 hingga 4 tahun — jangka pendek hingga menengah.",
        score: 2,
      },
      {
        label: "5 hingga 8 tahun — jangka menengah menuju panjang.",
        score: 3,
      },
      {
        label:
          "Lebih dari 8 tahun — jangka panjang dan siap melewati siklus pasar.",
        score: 4,
      },
    ],
  },
  {
    id: "drawdown",
    category: "Reaksi Psikologis",
    question:
      "Jika nilai portofolio investasi Anda tiba-tiba turun 15% dalam satu bulan akibat gejolak pasar, apa yang akan Anda lakukan?",
    options: [
      {
        label:
          "Langsung mencairkan seluruh dana agar kerugian tidak semakin besar.",
        score: 1,
      },
      {
        label:
          "Merasa cemas dan memindahkan sebagian besar dana ke instrumen yang lebih aman.",
        score: 2,
      },
      {
        label:
          "Tetap tenang, menahan investasi yang ada, dan menunggu pasar pulih.",
        score: 3,
      },
      {
        label:
          "Melihatnya sebagai peluang diskon untuk menambah investasi (top up).",
        score: 4,
      },
    ],
  },
  {
    id: "priority",
    category: "Prioritas Investasi",
    question: "Apa prioritas utama Anda dalam berinvestasi?",
    options: [
      {
        label:
          "Keamanan modal utama — yang penting nilai pokok tidak berkurang dan mudah dicairkan.",
        score: 1,
      },
      {
        label:
          "Pendapatan rutin yang stabil dengan fluktuasi nilai yang relatif kecil.",
        score: 2,
      },
      {
        label:
          "Pertumbuhan nilai aset yang seimbang antara risiko dan imbal hasil.",
        score: 3,
      },
      {
        label:
          "Pertumbuhan modal maksimal jangka panjang meski fluktuasinya tinggi.",
        score: 4,
      },
    ],
  },
  {
    id: "knowledge",
    category: "Pemahaman Pasar Modal",
    question:
      "Sejauh mana pemahaman dan pengalaman Anda terhadap instrumen investasi pasar modal?",
    options: [
      {
        label:
          "Baru mengenal tabungan/deposito dan belum pernah berinvestasi di pasar modal.",
        score: 1,
      },
      {
        label:
          "Memahami dasar reksa dana pasar uang atau SBN Ritel, namun masih belajar.",
        score: 2,
      },
      {
        label:
          "Cukup paham cara kerja reksa dana obligasi, campuran, dan risiko fluktuasi NAB.",
        score: 3,
      },
      {
        label:
          "Paham saham, indeks ekuitas, valuasi dasar, dan mekanisme bursa efek.",
        score: 4,
      },
    ],
  },
  {
    id: "cashflow",
    category: "Kestabilan Arus Kas",
    question:
      "Bagaimana kondisi kestabilan sumber penghasilan dan dana darurat Anda saat ini?",
    options: [
      {
        label: "Penghasilan belum tetap dan dana darurat belum terbentuk penuh.",
        score: 1,
      },
      {
        label:
          "Penghasilan cukup stabil, namun dana darurat baru mencukupi 1–3 bulan pengeluaran.",
        score: 2,
      },
      {
        label:
          "Penghasilan tetap dan sudah memiliki dana darurat 4–6 bulan pengeluaran.",
        score: 3,
      },
      {
        label:
          "Penghasilan sangat stabil dengan surplus bulanan besar dan dana darurat >6 bulan.",
        score: 4,
      },
    ],
  },
];

export const RISK_PROFILES = {
  konservatif: {
    key: "konservatif",
    name: "Konservatif",
    tagline: "Fokus Perlindungan Modal & Likuiditas Tinggi",
    scoreRange: "5 – 9",
    benchmarkNetReturnPct: 5.5,
    benchmarkLabel: "Acuan Konservatif (~5,5% bersih/thn)",
    description:
      "Anda mengutamakan keamanan nilai pokok investasi dan ketenangan pikiran dibandingkan mengejar imbal hasil tinggi. Portofolio diarahkan pada instrumen berisiko rendah, stabil, dan mudah dicairkan.",
    colorScheme: {
      badgeBg: "bg-[#E6F4F4]",
      badgeText: "text-[#0D7377]",
      badgeBorder: "border-[#B8DFDF]",
      accentBar: "bg-[#0D7377]",
    },
    allocation: [
      { label: "Pasar Uang / Deposito", percentage: 70, color: "#0D7377" },
      { label: "SBN Ritel / Obligasi Pendek", percentage: 30, color: "#14B8A6" },
    ],
  },
  moderat: {
    key: "moderat",
    name: "Moderat",
    tagline: "Keseimbangan Pertumbuhan & Stabilitas Nilai",
    scoreRange: "10 – 15",
    benchmarkNetReturnPct: 8.0,
    benchmarkLabel: "Acuan Moderat (~8,0% bersih/thn)",
    description:
      "Anda bersedia menerima fluktuasi nilai portofolio dalam batas wajar demi mendapatkan imbal hasil yang mampu melampaui inflasi secara konsisten untuk tujuan jangka menengah.",
    colorScheme: {
      badgeBg: "bg-[#F4F9F9]",
      badgeText: "text-[#0D7377]",
      badgeBorder: "border-[#B8DFDF]",
      accentBar: "bg-[#0D7377]",
    },
    allocation: [
      { label: "Obligasi / RDPT", percentage: 50, color: "#1E293B" },
      { label: "Reksa Dana Campuran / Emas", percentage: 30, color: "#0D7377" },
      { label: "Pasar Uang", percentage: 20, color: "#14B8A6" },
    ],
  },
  agresif: {
    key: "agresif",
    name: "Agresif",
    tagline: "Fokus Pertumbuhan Modal Maksimal Jangka Panjang",
    scoreRange: "16 – 20",
    benchmarkNetReturnPct: 11.5,
    benchmarkLabel: "Acuan Agresif (~11,5% bersih/thn)",
    description:
      "Anda memiliki toleransi risiko tinggi, pemahaman pasar yang baik, serta kesiapan mental menghadapi gejolak pasar jangka pendek demi memaksimalkan efek compounding jangka panjang.",
    colorScheme: {
      badgeBg: "bg-[#FFF5F2]",
      badgeText: "text-[#C24B31]",
      badgeBorder: "border-[#FAD2C8]",
      accentBar: "bg-[#E06D53]",
    },
    allocation: [
      { label: "Saham / Reksa Dana Saham", percentage: 75, color: "#0D7377" },
      { label: "Obligasi / Pasar Uang", percentage: 25, color: "#E06D53" },
    ],
  },
};

export const OJK_VERIFICATION_NOTE =
  "Pastikan selalu memverifikasi status izin resmi perusahaan efek, APERD, bank, maupun manajer investasi melalui Kontak Resmi OJK 157 (Telepon/WhatsApp 081-157-157-157) atau situs resmi ojk.go.id / waspadainvestasi.ojk.go.id sebelum menyetorkan dana.";

export const INSTRUMENTS_BY_PROFILE = {
  konservatif: [
    {
      id: "rdpu",
      name: "Reksa Dana Pasar Uang (RDPU)",
      shortName: "RD Pasar Uang",
      category: "Reksa Dana Pasar Uang",
      badge: "Paling Fleksibel",
      exampleProducts: [
        "Sucorinvest Money Market Fund",
        "Batavia Dana Kas Maxima",
        "Bahana Dana Likuid",
      ],
      grossReturnPct: 5.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0,
      feeLabel: "0% biaya beli/jual (NAB sudah net biaya MI)",
      riskLevel: "Sangat Rendah",
      liquidity: "T+1 s.d. T+2 Hari Bursa (maks. T+7 sesuai POJK)",
      minInvestment: "Mulai Rp 10.000",
      minInvestmentAmount: 10000,
      description:
        "Menempatkan dana pada deposito perbankan dan surat utang jatuh tempo <1 tahun. Pertumbuhan stabil nyaris tanpa fluktuasi negatif dan bukan merupakan objek pajak penghasilan (PPh 0%).",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
        "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
        "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
        "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
      ],
      requirements: [
        "Wajib memiliki e-KTP aktif untuk verifikasi akun (KYC) di APERD berizin OJK.",
        "Perhatikan cut-off time transaksi pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa sesuai POJK.",
        "Baca Prospektus & Fund Fact Sheet untuk memeriksa komposisi portofolio dan Bank Kustodian.",
        "Bukan produk simpanan bank sehingga tidak dijamin LPS, namun diawasi ketat oleh OJK.",
      ],
      rules: [
        "Cut-off time transaksi pukul 13.00 WIB pada hari bursa; pencairan umumnya T+1 s.d. T+2 dan maksimal T+7 hari bursa.",
        "Hasil investasi reksa dana bukan merupakan objek pajak penghasilan (PPh 0% bagi pemegang unit), cukup dilaporkan di SPT sebagai harta.",
        "Tidak dijamin LPS karena bukan simpanan bank, namun diawasi OJK dan aset disimpan terpisah oleh Bank Kustodian.",
      ],
    },
    {
      id: "sbn-ritel",
      name: "Surat Berharga Negara (SBN Ritel: ORI / SBR / SR / ST)",
      shortName: "SBN Ritel",
      category: "Surat Berharga Negara",
      badge: "Dijamin Negara 100%",
      exampleProducts: [
        "Obligasi Negara Ritel (ORI)",
        "Savings Bond Ritel (SBR)",
        "Sukuk Ritel (SR) & Sukuk Tabungan (ST)",
      ],
      grossReturnPct: 6.35,
      taxRatePct: 10,
      taxType: "on_return",
      taxLabel: "10% PPh Final Kupon",
      feeRatePct: 0,
      feeLabel: "0% biaya transaksi via Mitra Distribusi Kemenkeu",
      riskLevel: "Sangat Rendah",
      liquidity:
        "Pasar Sekunder T+2 (ORI/SR) / Early Redemption maks. 50% (SBR/ST)",
      minInvestment: "Mulai Rp 1.000.000",
      minInvestmentAmount: 1000000,
      description:
        "Surat utang resmi terbitan Kementerian Keuangan RI dengan pembayaran kupon bulanan yang stabil. Pokok dan kuponnya dijamin penuh oleh Undang-Undang APBN.",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — Mitra Distribusi Kemenkeu)",
        "Bareksa (PT Bareksa Portal Investasi — Mitra Distribusi Kemenkeu)",
        "Tanamduit (PT Star Mercato Capitale — Mitra Distribusi Kemenkeu)",
        "SBN Online Bank Persepsi Resmi (BCA / Mandiri / BNI / BRI)",
      ],
      requirements: [
        "WNI pemilik e-KTP dengan SID (Single Investor Identification) serta rekening bank aktif.",
        "Pemesanan hanya dapat dilakukan selama masa penawaran resmi Kementerian Keuangan melalui Mitra Distribusi resmi.",
        "Mematuhi minimum holding period sebelum ORI/SR dijual di pasar sekunder atau pengajuan Early Redemption untuk SBR/ST.",
        "Kupon bulanan dikenakan PPh Final 10% secara otomatis dan disarankan untuk diinvestasikan ulang.",
      ],
      rules: [
        "Terdapat periode holding (minimum holding period) sebelum ORI/SR bisa dijual di pasar sekunder.",
        "Untuk seri non-tradable (SBR/ST), pencairan sebelum jatuh tempo hanya lewat fasilitas Early Redemption maksimal 50%.",
        "Pajak final kupon obligasi negara sebesar 10% (lebih ringan dibanding PPh Final deposito 20%).",
      ],
    },
    {
      id: "deposito",
      name: "Deposito Berjangka Bank (IDR)",
      shortName: "Deposito Bank",
      category: "Perbankan",
      badge: "Kepastian Bunga Tetap",
      exampleProducts: [
        "Deposito Berjangka Bank Umum BUMN/Swasta",
        "Deposito Bank Digital Peserta Penjaminan LPS",
      ],
      grossReturnPct: 4.75,
      taxRatePct: 20,
      taxType: "on_return",
      taxLabel: "20% PPh Final Bunga (Simpanan >Rp7,5 Jt)",
      feeRatePct: 0,
      feeLabel: "0% biaya pengelolaan (materai Rp10.000 jika berlaku)",
      riskLevel: "Sangat Rendah",
      liquidity:
        "Cair saat jatuh tempo tenor (1–12 bulan); cair awal kena penalti",
      minInvestment: "Mulai Rp 5.000.000 (Digital mulai Rp 1.000.000)",
      minInvestmentAmount: 5000000,
      description:
        "Simpanan berjangka di Bank Umum/Bank Digital berizin OJK dengan tingkat bunga tetap. Cocok untuk dana parkir jangka pendek yang membutuhkan kepastian nominal jatuh tempo.",
      platforms: [
        "myBCA / Blu (PT Bank Central Asia / PT BCA Digital — OJK & LPS)",
        "Livin' by Mandiri (PT Bank Mandiri Tbk — OJK & LPS)",
        "Bank Jago (PT Bank Jago Tbk — OJK & LPS)",
        "SeaBank (PT Bank Seabank Indonesia — OJK & LPS)",
      ],
      requirements: [
        "Memiliki rekening tabungan aktif di Bank Umum/Bank Digital berizin OJK dan peserta penjaminan LPS.",
        "Dana terkunci sesuai tenor pilihan (1, 3, 6, atau 12 bulan); pencairan sebelum jatuh tempo berpotensi penalti.",
        "Perhatikan batas tingkat bunga penjaminan LPS agar simpanan hingga Rp2 miliar per nasabah per bank tetap terjamin.",
        "Bunga deposito otomatis dipotong PPh Final 20% untuk total simpanan di atas Rp7.500.000.",
      ],
      rules: [
        "Pencairan sebelum tanggal jatuh tempo umumnya dikenakan penalti break atau bunga berjalan tidak dibayarkan.",
        "Bunga deposito dikenakan PPh Final 20% untuk total saldo simpanan di atas Rp7.500.000.",
        "Dijamin LPS hingga Rp2 miliar per nasabah per bank selama suku bunga tidak melebihi tingkat bunga penjaminan LPS yang berlaku.",
      ],
    },
  ],
  moderat: [
    {
      id: "rdpt",
      name: "Reksa Dana Pendapatan Tetap (RDPT)",
      shortName: "RD Pendapatan Tetap",
      category: "Reksa Dana Pendapatan Tetap",
      badge: "Inti Profil Moderat",
      exampleProducts: [
        "ABF Indonesia Bond Index Fund",
        "Manulife Obligasi Unggulan",
        "Sucorinvest Stable Fund",
      ],
      grossReturnPct: 7.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.15,
      feeLabel: "~0,15%/thn estimasi biaya transaksi/platform",
      riskLevel: "Rendah – Menengah",
      liquidity: "T+2 s.d. T+4 Hari Bursa (maks. T+7 sesuai POJK)",
      minInvestment: "Mulai Rp 100.000",
      minInvestmentAmount: 100000,
      description:
        "Mayoritas aset (>=80%) ditempatkan pada obligasi pemerintah dan korporasi berkualitas. Memberikan imbal hasil lebih tinggi dari pasar uang dengan gejolak terkendali.",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
        "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
        "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
        "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
      ],
      requirements: [
        "Registrasi akun APERD berizin OJK dengan e-KTP dan rekening bank pribadi untuk proses pencairan.",
        "Pahami cut-off time NAB pukul 13.00 WIB hari bursa serta penyelesaian dana T+2 s.d. T+4 (maks. T+7 hari bursa).",
        "Cermati isi Fund Fact Sheet dan Prospektus terutama durasi obligasi serta peringkat kredit penerbit.",
        "Harga NAB dapat berfluktuasi mengikuti perubahan suku bunga acuan Bank Indonesia.",
      ],
      rules: [
        "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa sesuai ketentuan POJK.",
        "Harga NAB dapat berfluktuasi saat suku bunga acuan BI berubah, terutama pada obligasi bertenor panjang.",
        "Reksa dana bukan merupakan objek pajak penghasilan (PPh 0% bagi pemegang unit penyertaan).",
      ],
    },
    {
      id: "rd-campuran",
      name: "Reksa Dana Campuran",
      shortName: "RD Campuran",
      category: "Reksa Dana Campuran",
      badge: "Pertumbuhan Seimbang",
      exampleProducts: [
        "Schroder Dana Kombinasi",
        "Sucorinvest Flexi Fund",
        "Panin Dana Unggulan",
      ],
      grossReturnPct: 9.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.25,
      feeLabel: "~0,25%/thn estimasi biaya beli/switching",
      riskLevel: "Menengah",
      liquidity: "T+2 s.d. T+5 Hari Bursa (maks. T+7 sesuai POJK)",
      minInvestment: "Mulai Rp 100.000",
      minInvestmentAmount: 100000,
      description:
        "Mengombinasikan saham, obligasi, dan pasar uang dalam satu produk yang dikelola aktif oleh Manajer Investasi untuk menangkap peluang naik sekaligus meredam penurunan pasar.",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
        "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
        "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
        "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
      ],
      requirements: [
        "Akun terverifikasi e-KTP di platform APERD resmi yang diawasi OJK.",
        "Order sebelum pukul 13.00 WIB memakai NAB hari bursa berjalan; pencairan maksimal T+7 hari bursa sesuai POJK.",
        "Wajib membaca Prospektus untuk mengetahui rentang bobot maksimal saham vs obligasi.",
        "Disarankan untuk horizon investasi minimal 3–5 tahun agar fluktuasi jangka pendek teredam.",
      ],
      rules: [
        "Cut-off time transaksi NAB pukul 13.00 WIB setiap hari bursa; bukan objek pajak PPh (0%).",
        "Alokasi antara saham dan obligasi bersifat dinamis sesuai pandangan Manajer Investasi terhadap kondisi ekonomi.",
        "Disarankan untuk horizon investasi minimal 3–5 tahun agar fluktuasi jangka pendek dapat teredam.",
      ],
    },
    {
      id: "obligasi-korporasi",
      name: "Obligasi Negara FR / Obligasi Korporasi",
      shortName: "Obligasi FR / Korporasi",
      category: "Efek Bersifat Utang",
      badge: "Kupon Menengah-Tinggi",
      exampleProducts: [
        "Obligasi Negara Fixed Rate (FR0096 / FR0100)",
        "Obligasi Korporasi Rating AA–AAA (BUMN/Perbankan)",
      ],
      grossReturnPct: 7.9,
      taxRatePct: 10,
      taxType: "on_return",
      taxLabel: "10% PPh Final Kupon & Capital Gain",
      feeRatePct: 0.2,
      feeLabel: "~0,2%/thn spread harga & kustodian",
      riskLevel: "Menengah",
      liquidity: "T+2 Hari Bursa via Pasar Sekunder",
      minInvestment: "Mulai Rp 1.000.000",
      minInvestmentAmount: 1000000,
      description:
        "Surat utang pemerintah (seri FR) atau perusahaan mapan berperingkat kredit tinggi dengan kupon tetap berkala dan peluang capital gain jika suku bunga turun.",
      platforms: [
        "Stockbit Sekuritas (PT Stockbit Sekuritas Digital — PPE OJK)",
        "IPOT (PT Indo Premier Sekuritas — PPE OJK)",
        "Mandiri Sekuritas (PT Mandiri Sekuritas — PPE OJK)",
        "Mirae Asset Sekuritas (PT Mirae Asset Sekuritas Indonesia — PPE OJK)",
      ],
      requirements: [
        "Wajib memiliki SID Obligasi, Sub-Rekening Efek (SRE), serta RDN melalui Anggota Bursa / PPE berizin OJK.",
        "Verifikasi peringkat kredit (rating PEFINDO minimal A/AA) khusus untuk obligasi korporasi.",
        "Harga jual sebelum jatuh tempo mengikuti harga pasar obligasi (dapat di atas atau di bawah par).",
        "Kupon dan selisih jual obligasi dikenakan PPh Final sebesar 10% sesuai peraturan perpajakan Indonesia.",
      ],
      rules: [
        "Transaksi di pasar sekunder diselesaikan dalam T+2 hari bursa dengan harga bersih ditambah bunga berjalan (accrued interest).",
        "Obligasi korporasi memiliki risiko gagal bayar penerbit sehingga wajib mengecek rating kredit dan laporan keuangan.",
        "Jika dipegang hingga jatuh tempo (hold to maturity), pokok dibayar penuh 100% selama penerbit tidak gagal bayar.",
      ],
    },
    {
      id: "emas-logam-mulia",
      name: "Emas / Logam Mulia (Fisik & Digital)",
      shortName: "Emas / Logam Mulia",
      category: "Komoditas & Lindung Nilai",
      badge: "Pelindung Inflasi",
      exampleProducts: [
        "Emas Batangan Antam (CertiEye) / UBS",
        "Tabungan Emas PT Pegadaian",
      ],
      grossReturnPct: 8.2,
      taxRatePct: 0.25,
      taxType: "on_transaction",
      taxLabel: "0,25% PPh 22 Pembelian Emas Batangan (ber-NPWP)",
      feeRatePct: 1.5,
      feeLabel: "~1,5%/thn amortisasi selisih spread beli-buyback",
      riskLevel: "Menengah",
      liquidity: "Instan (Digital) / 1–2 Hari Kerja (Buyback Fisik)",
      minInvestment: "Mulai Rp 10.000 (Digital) / Rp 1.500.000 (1 gram)",
      minInvestmentAmount: 10000,
      description:
        "Aset komoditas safe haven (bukan efek pasar modal) yang menjaga daya beli jangka panjang terhadap inflasi dan pelemahan nilai tukar, tersedia dalam bentuk cetak fisik maupun saldo digital.",
      platforms: [
        "Pegadaian Digital (PT Pegadaian — Berizin & Diawasi OJK)",
        "Brankas LM Antam (PT Aneka Tambang Tbk — Fisik/Brankas Resmi)",
        "Bareksa Emas (Mitra Emas Fisik Digital — Diawasi BAPPEBTI)",
      ],
      requirements: [
        "Registrasi identitas e-KTP & NPWP pada lembaga resmi (PT Pegadaian diawasi OJK / pedagang fisik emas berizin BAPPEBTI).",
        "Pahami selisih harga beli dan harga buyback (spread) sekitar 5%–8% sehingga kurang ideal untuk jangka <2 tahun.",
        "Jika mencetak emas fisik, dikenakan biaya cetak sesuai pecahan gramasi.",
        "Simpan sertifikat keaslian (CertiEye/Antam) dengan baik untuk kemudahan buyback.",
      ],
      rules: [
        "Spread harga beli dan jual kembali cukup lebar di awal, sehingga optimal untuk penyimpanan jangka >= 3–5 tahun.",
        "Harga emas dipengaruhi harga emas dunia (USD/oz) dan kurs Rupiah terhadap Dolar AS.",
        "Emas bukan instrumen efek pasar modal; pastikan penyedia tabungan emas diawasi OJK (Pegadaian) atau BAPPEBTI dengan cadangan fisik 1:1.",
      ],
    },
  ],
  agresif: [
    {
      id: "rd-saham-indeks",
      name: "Reksa Dana Saham / Indeks (IDX30 / LQ45)",
      shortName: "RD Saham / Indeks",
      category: "Reksa Dana Ekuitas",
      badge: "Terdiversifikasi Otomatis",
      exampleProducts: [
        "BNI-AM Indeks IDX30",
        "Sucorinvest Equity Fund",
        "Panin Dana Maksima",
      ],
      grossReturnPct: 12.0,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.2,
      feeLabel: "~0,2%/thn estimasi biaya transaksi platform",
      riskLevel: "Tinggi",
      liquidity: "T+2 s.d. T+7 Hari Bursa (maks. T+7 sesuai POJK)",
      minInvestment: "Mulai Rp 100.000",
      minInvestmentAmount: 100000,
      description:
        "Minimal 80% dana diinvestasikan pada kumpulan saham berkapitalisasi besar dan likuid di BEI. Cocok untuk memaksimalkan pertumbuhan jangka panjang secara terdiversifikasi dan bebas PPh (0%).",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
        "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
        "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
        "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
      ],
      requirements: [
        "Akun terverifikasi e-KTP di APERD resmi berizin OJK serta rekening bank pribadi.",
        "Perhatikan cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa sesuai POJK.",
        "Baca Prospektus & Fund Fact Sheet untuk memeriksa expense ratio dan daftar 10 saham terbesar.",
        "Sangat dianjurkan memakai strategi Dollar Cost Averaging (setor rutin) untuk horizon >= 5 tahun.",
      ],
      rules: [
        "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa.",
        "Fluktuasi harian cukup tinggi mengikuti pergerakan IHSG dan sentimen ekonomi makro.",
        "Reksa dana bukan merupakan objek pajak penghasilan (PPh 0% bagi pemegang unit).",
      ],
    },
    {
      id: "saham-bluechip",
      name: "Saham Blue Chip & Growth (Bursa Efek Indonesia)",
      shortName: "Saham / ETF BEI",
      category: "Ekuitas Langsung",
      badge: "Potensi Return Tertinggi",
      exampleProducts: [
        "Saham Blue Chip (BBCA, BMRI, BBRI, TLKM)",
        "Saham Growth Sektor Konsumer/Energi",
        "ETF Indeks LQ45 / IDX30",
      ],
      grossReturnPct: 13.5,
      taxRatePct: 0.1,
      taxType: "on_transaction",
      taxLabel: "0,1% PPh Final Penjualan Saham (Bruto)",
      feeRatePct: 0.4,
      feeLabel: "~0,4%/thn estimasi fee broker (beli ~0,15% & jual ~0,25%)",
      riskLevel: "Tinggi",
      liquidity: "T+2 Hari Bursa (Jam Bursa BEI 09.00–16.00 WIB)",
      minInvestment: "Mulai Rp 100.000 (1 Lot = 100 Lembar)",
      minInvestmentAmount: 100000,
      description:
        "Kepemilikan langsung saham perusahaan mapan berfundamental kuat atau ETF indeks di Bursa Efek Indonesia dengan potensi capital gain dan dividen tahunan.",
      platforms: [
        "Stockbit Sekuritas (PT Stockbit Sekuritas Digital — Anggota Bursa OJK)",
        "Ajaib Sekuritas (PT Ajaib Sekuritas Asia — Anggota Bursa OJK)",
        "IPOT (PT Indo Premier Sekuritas — Anggota Bursa OJK)",
        "Mirae Asset Sekuritas (PT Mirae Asset Sekuritas Indonesia — Anggota Bursa OJK)",
        "Mandiri Sekuritas (PT Mandiri Sekuritas — Anggota Bursa OJK)",
      ],
      requirements: [
        "Wajib membuka Rekening Dana Nasabah (RDN) dan memiliki SID/SRE melalui Perantara Pedagang Efek / Anggota Bursa berizin OJK.",
        "Melampirkan e-KTP aktif, NPWP (opsional namun disarankan), dan rekening bank lokal.",
        "Pembelian minimal 1 lot (100 lembar saham); penyelesaian dana transaksi bursa berlaku T+2 hari bursa.",
        "Setiap transaksi penjualan dikenakan PPh Final 0,1% dari nilai bruto penjualan + brokerage fee beli/jual.",
      ],
      rules: [
        "Wajib memiliki RDN (Rekening Dana Nasabah) atas nama pribadi; penyelesaian transaksi bursa berlaku T+2.",
        "Setiap transaksi jual saham di BEI dikenakan pajak final 0,1% dari nilai bruto transaksi penjualan + fee broker.",
        "Dividen dalam negeri bebas PPh Final (0%) apabila diinvestasikan kembali di Indonesia sesuai aturan perpajakan yang berlaku.",
      ],
    },
    {
      id: "kombinasi-agresif",
      name: "Portofolio Agresif 75% RD Saham + 25% SBN Ritel",
      shortName: "75% Ekuitas + 25% SBN",
      category: "Portofolio Terkelola",
      badge: "Sesuai Alokasi Risiko",
      exampleProducts: [
        "75% RD Indeks IDX30 + 25% SBN Ritel (ORI/SR)",
        "Portofolio Kombinasi Ekuitas + Obligasi Negara",
      ],
      grossReturnPct: 10.6,
      taxRatePct: 1.5,
      taxType: "on_return",
      taxLabel: "~1,5% Efektif (75% RD PPh 0% + 25% Kupon SBN 10%)",
      feeRatePct: 0.15,
      feeLabel: "~0,15%/thn estimasi biaya transaksi & rebalancing",
      riskLevel: "Tinggi (Terkendali)",
      liquidity: "T+2 s.d. T+7 Hari Bursa (RD) / Pasar Sekunder T+2 (SBN)",
      minInvestment: "Mulai Rp 1.100.000 (Rp100 rb RD + Rp1 jt SBN Ritel)",
      minInvestmentAmount: 1100000,
      description:
        "Mengikuti persentase alokasi ideal profil Agresif (75% ekuitas reksa dana, 25% penyangga SBN Ritel dijamin negara) untuk menjaga stabilitas amunisi saat pasar terkoreksi.",
      platforms: [
        "Bibit (PT Bibit Tumbuh Bersama — APERD OJK & Midis Kemenkeu)",
        "Bareksa (PT Bareksa Portal Investasi — APERD OJK & Midis Kemenkeu)",
        "Tanamduit (PT Star Mercato Capitale — APERD OJK & Midis Kemenkeu)",
      ],
      requirements: [
        "Akun terverifikasi e-KTP di APERD berizin OJK sekaligus Mitra Distribusi resmi SBN Kemenkeu.",
        "Mematuhi jam cut-off 13.00 WIB untuk reksa dana (maks. pencairan T+7 hari bursa) serta minimal Rp1 juta kelipatan pembelian SBN.",
        "Disiplin melakukan rebalancing berkala tiap 6–12 bulan agar rasio 75:25 tetap terjaga.",
        "Membaca Prospektus & Memorandum Informasi SBN sebelum menempatkan dana rutin.",
      ],
      rules: [
        "Lakukan rebalancing setiap 6–12 bulan: jika porsi saham melonjak >80%, pindahkan sebagian profit ke SBN/pasar uang.",
        "Jangan mencairkan porsi saham saat pasar terkoreksi >10% jika tujuan dana masih di atas 3 tahun.",
        "Porsi Reksa Dana berstatus bukan objek pajak PPh (0%), sedangkan kupon SBN dikenakan PPh Final 10%.",
      ],
    },
  ],
};

/**
 * Mengacak urutan elemen array tanpa mengubah array asli menggunakan algoritma Fisher-Yates Shuffle.
 */
export function shuffleArrayFisherYates(items = []) {
  const arr = Array.isArray(items) ? [...items] : [];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Menghasilkan peta urutan skor opsi jawaban teracak untuk seluruh pertanyaan kuesioner.
 * Format: { [questionId]: [scoreA, scoreB, scoreC, scoreD] }
 */
export function generateShuffledQuestionOrder(questions = RISK_QUESTIONS) {
  const orderMap = {};
  questions.forEach((q) => {
    const scores = q.options.map((opt) => opt.score);
    orderMap[q.id] = shuffleArrayFisherYates(scores);
  });
  return orderMap;
}

/**
 * Memvalidasi apakah objek orderMap dari localStorage memiliki struktur & skor lengkap (1..4).
 */
export function isValidQuestionOrderMap(orderMap, questions = RISK_QUESTIONS) {
  if (!orderMap || typeof orderMap !== "object") return false;
  return questions.every((q) => {
    const scores = orderMap[q.id];
    if (!Array.isArray(scores) || scores.length !== q.options.length) {
      return false;
    }
    const expected = new Set(q.options.map((opt) => opt.score));
    const actual = new Set(scores.map((s) => Number(s)));
    if (expected.size !== actual.size) return false;
    for (const s of expected) {
      if (!actual.has(s)) return false;
    }
    return true;
  });
}

/**
 * Mengembalikan daftar opsi jawaban sesuai urutan acak (jika valid) dengan menjaga skor asli tiap objek.
 */
export function getOrderedOptionsForQuestion(question, orderMap) {
  if (!question || !Array.isArray(question.options)) return [];
  const customOrder = orderMap?.[question.id];
  if (!Array.isArray(customOrder) || customOrder.length !== question.options.length) {
    return question.options;
  }
  const ordered = customOrder
    .map((score) => question.options.find((opt) => opt.score === Number(score)))
    .filter(Boolean);
  return ordered.length === question.options.length ? ordered : question.options;
}

/**
 * Menghitung total skor kuesioner dan menentukan kategori profil risiko.
 * @param {Record<string, number>} answers - map id pertanyaan ke bobot skor (1..4)
 */
export function calculateRiskProfile(answers = {}) {
  const answeredValues = RISK_QUESTIONS.map((q) => Number(answers[q.id])).filter(
    (v) => Number.isFinite(v) && v >= 1 && v <= 4
  );

  const totalScore = answeredValues.reduce((sum, score) => sum + score, 0);
  const maxScore = RISK_QUESTIONS.length * 4;
  const isComplete = answeredValues.length === RISK_QUESTIONS.length;

  let profileKey = "moderat";
  if (totalScore <= 9) {
    profileKey = "konservatif";
  } else if (totalScore <= 15) {
    profileKey = "moderat";
  } else {
    profileKey = "agresif";
  }

  return {
    totalScore,
    maxScore,
    answeredCount: answeredValues.length,
    totalQuestions: RISK_QUESTIONS.length,
    isComplete,
    profileKey,
    profile: RISK_PROFILES[profileKey],
  };
}

export function getInstrumentsForProfile(profileKey) {
  return INSTRUMENTS_BY_PROFILE[profileKey] || INSTRUMENTS_BY_PROFILE.moderat;
}

export function getInstrumentById(profileKey, instrumentId) {
  const list = getInstrumentsForProfile(profileKey);
  return list.find((item) => item.id === instrumentId) || list[0];
}

export function getEvaluationSchedule(scheduleId) {
  return (
    EVALUATION_SCHEDULES.find((s) => s.id === scheduleId) ||
    EVALUATION_SCHEDULES[3]
  );
}
