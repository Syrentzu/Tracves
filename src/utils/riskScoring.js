/**
 * Database pertanyaan profil risiko, logika skoring, kategori profil risiko,
 * jadwal evaluasi berkala, serta opsi instrumen investasi pasar Indonesia.
 */

export const EVALUATION_SCHEDULES = [
  {
    id: "bulanan",
    label: "Bulanan",
    intervalLabel: "Setiap 1 Bulan",
    description: "Cocok untuk pemantauan rutin arus kas, setoran autodebet, dan disiplin awal.",
    checklist: [
      "Pastikan setoran rutin bulanan sudah masuk sesuai nominal rencana.",
      "Cek mutasi RDN / aplikasi investasi agar tidak ada transaksi gagal atau tertunda.",
      "Evaluasi rasio dana darurat dan arus kas rumah tangga sebelum alokasi bulan berikutnya.",
      "Catat nilai portofolio saat ini untuk memantau tren jangka pendek tanpa panik.",
    ],
  },
  {
    id: "kuartalan",
    label: "Kuartalan (3 Bulan)",
    intervalLabel: "Setiap 3 Bulan",
    description: "Ideal untuk menyeimbangkan pemantauan kinerja dan ketenangan psikologis.",
    checklist: [
      "Bandingkan nilai portofolio aktual terhadap proyeksi target kuartalan.",
      "Periksa perubahan suku bunga BI, inflasi terkini, atau kinerja manajer investasi.",
      "Lakukan rebalancing ringan jika komposisi aset menyimpang lebih dari 5% dari target.",
      "Pastikan tidak ada biaya admin tersembunyi atau perubahan aturan pajak/platform.",
    ],
  },
  {
    id: "semesteran",
    label: "Semesteran (6 Bulan)",
    intervalLabel: "Setiap 6 Bulan",
    description: "Seimbang untuk investor sibuk dengan horizon investasi menengah hingga panjang.",
    checklist: [
      "Evaluasi kinerja return bersih 6 bulan terakhir dibandingkan target tahunan dan inflasi.",
      "Lakukan rebalancing portofolio agar bobot aset kembali sesuai profil risiko Anda.",
      "Tinjau ulang apakah ada kenaikan penghasilan yang memungkinkan top-up setoran bulanan.",
      "Cek jatuh tempo SBN Ritel atau deposito jika perlu diperpanjang (rollover) atau dialihkan.",
    ],
  },
  {
    id: "tahunan",
    label: "Tahunan",
    intervalLabel: "Setiap 12 Bulan",
    description: "Terbaik untuk investasi jangka panjang agar terhindar dari noise pasar harian.",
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
    question: "Berapa lama Anda berencana membiarkan dana investasi ini berkembang sebelum dicairkan?",
    options: [
      {
        label: "Kurang dari 2 tahun — saya butuh kepastian dana dalam waktu dekat.",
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
        label: "Lebih dari 8 tahun — jangka panjang dan siap melewati siklus pasar.",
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
        label: "Langsung mencairkan seluruh dana agar kerugian tidak semakin besar.",
        score: 1,
      },
      {
        label: "Merasa cemas dan memindahkan sebagian besar dana ke instrumen yang lebih aman.",
        score: 2,
      },
      {
        label: "Tetap tenang, menahan investasi yang ada, dan menunggu pasar pulih.",
        score: 3,
      },
      {
        label: "Melihatnya sebagai peluang diskon untuk menambah investasi (top up).",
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
        label: "Keamanan modal utama — yang penting nilai pokok tidak berkurang dan mudah dicairkan.",
        score: 1,
      },
      {
        label: "Pendapatan rutin yang stabil dengan fluktuasi nilai yang relatif kecil.",
        score: 2,
      },
      {
        label: "Pertumbuhan nilai aset yang seimbang antara risiko dan imbal hasil.",
        score: 3,
      },
      {
        label: "Pertumbuhan modal maksimal jangka panjang meski fluktuasinya tinggi.",
        score: 4,
      },
    ],
  },
  {
    id: "knowledge",
    category: "Pemahaman Pasar Modal",
    question: "Sejauh mana pemahaman dan pengalaman Anda terhadap instrumen investasi pasar modal?",
    options: [
      {
        label: "Baru mengenal tabungan/deposito dan belum pernah berinvestasi di pasar modal.",
        score: 1,
      },
      {
        label: "Memahami dasar reksa dana pasar uang atau SBN Ritel, namun masih belajar.",
        score: 2,
      },
      {
        label: "Cukup paham cara kerja reksa dana obligasi, campuran, dan risiko fluktuasi NAB.",
        score: 3,
      },
      {
        label: "Paham saham, indeks ekuitas, valuasi dasar, dan mekanisme bursa efek.",
        score: 4,
      },
    ],
  },
  {
    id: "cashflow",
    category: "Kestabilan Arus Kas",
    question: "Bagaimana kondisi kestabilan sumber penghasilan dan dana darurat Anda saat ini?",
    options: [
      {
        label: "Penghasilan belum tetap dan dana darurat belum terbentuk penuh.",
        score: 1,
      },
      {
        label: "Penghasilan cukup stabil, namun dana darurat baru mencukupi 1–3 bulan pengeluaran.",
        score: 2,
      },
      {
        label: "Penghasilan tetap dan sudah memiliki dana darurat 4–6 bulan pengeluaran.",
        score: 3,
      },
      {
        label: "Penghasilan sangat stabil dengan surplus bulanan besar dan dana darurat >6 bulan.",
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
    description:
      "Anda mengutamakan keamanan nilai pokok investasi dan ketenangan pikiran dibandingkan mengejar imbal hasil tinggi. Portofolio diarahkan pada instrumen berisiko rendah, stabil, dan mudah dicairkan.",
    colorScheme: {
      badgeBg: "bg-slate-100",
      badgeText: "text-slate-800",
      badgeBorder: "border-slate-200",
      accentBar: "bg-slate-700",
    },
    allocation: [
      { label: "Pasar Uang / Deposito", percentage: 80, color: "#334155" },
      { label: "Obligasi Jangka Pendek", percentage: 20, color: "#94a3b8" },
    ],
  },
  moderat: {
    key: "moderat",
    name: "Moderat",
    tagline: "Keseimbangan Pertumbuhan & Stabilitas Nilai",
    scoreRange: "10 – 15",
    description:
      "Anda bersedia menerima fluktuasi nilai portofolio dalam batas wajar demi mendapatkan imbal hasil yang mampu melampaui inflasi secara konsisten untuk tujuan jangka menengah.",
    colorScheme: {
      badgeBg: "bg-rose-50",
      badgeText: "text-rose-700",
      badgeBorder: "border-rose-200",
      accentBar: "bg-rose-700",
    },
    allocation: [
      { label: "Obligasi / RDPT", percentage: 50, color: "#1e293b" },
      { label: "Reksa Dana Campuran", percentage: 30, color: "#be123c" },
      { label: "Pasar Uang", percentage: 20, color: "#94a3b8" },
    ],
  },
  agresif: {
    key: "agresif",
    name: "Agresif",
    tagline: "Fokus Pertumbuhan Modal Maksimal Jangka Panjang",
    scoreRange: "16 – 20",
    description:
      "Anda memiliki toleransi risiko tinggi, pemahaman pasar yang baik, serta kesiapan mental menghadapi gejolak pasar jangka pendek demi memaksimalkan efek compounding jangka panjang.",
    colorScheme: {
      badgeBg: "bg-rose-50",
      badgeText: "text-rose-700",
      badgeBorder: "border-rose-200",
      accentBar: "bg-rose-700",
    },
    allocation: [
      { label: "Saham / Reksa Dana Saham", percentage: 75, color: "#be123c" },
      { label: "Obligasi / Pasar Uang", percentage: 25, color: "#475569" },
    ],
  },
};

export const INSTRUMENTS_BY_PROFILE = {
  konservatif: [
    {
      id: "rdpu",
      name: "Reksa Dana Pasar Uang (RDPU)",
      shortName: "RD Pasar Uang",
      category: "Reksa Dana",
      badge: "Paling Populer Pemula",
      grossReturnPct: 5.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0,
      feeLabel: "0% biaya beli/jual (NAB sudah net biaya MI)",
      riskLevel: "Sangat Rendah",
      liquidity: "T+1 s.d. T+2 Hari Bursa",
      minInvestment: "Mulai Rp 10.000",
      description:
        "Menempatkan dana pada deposito perbankan dan surat utang jatuh tempo <1 tahun. Pertumbuhan stabil nyaris tanpa fluktuasi negatif dan bebas potongan pajak dividen/kupon bagi investor.",
      platforms: ["Bibit", "Bareksa", "Makmur", "Tanamduit"],
      rules: [
        "Cut-off time transaksi pukul 13.00 WIB pada hari bursa; order setelahnya diproses memakai NAB hari bursa berikutnya.",
        "Hasil investasi reksa dana merupakan bukan objek pajak (UU PPh), cukup dilaporkan di SPT sebagai harta.",
        "Tidak dijamin LPS karena bukan produk simpanan bank, namun diawasi OJK dan aset disimpan oleh Bank Kustodian.",
      ],
    },
    {
      id: "sbn-ritel",
      name: "SBN Ritel (ORI / SBR / Sukuk Ritel)",
      shortName: "SBN Ritel",
      category: "Surat Berharga Negara",
      badge: "Dijamin Negara",
      grossReturnPct: 6.3,
      taxRatePct: 10,
      taxType: "on_return",
      taxLabel: "10% Pajak Final Kupon",
      feeRatePct: 0,
      feeLabel: "0% biaya transaksi via Mitra Distribusi",
      riskLevel: "Sangat Rendah",
      liquidity: "Masa tunggu / Pasar Sekunder",
      minInvestment: "Mulai Rp 1.000.000",
      description:
        "Surat utang resmi terbitan Kementerian Keuangan RI dengan pembayaran kupon bulanan yang stabil dan pembayaran pokok serta kupon dijamin penuh oleh Undang-Undang.",
      platforms: ["SBN Online Bank Persepsi (BCA/Mandiri/BNI/BRI)", "Bibit", "Bareksa", "Stockbit"],
      rules: [
        "Terdapat periode holding (minimum holding period) sebelum ORI/SR bisa dijual di pasar sekunder.",
        "Untuk seri non-tradable (SBR/ST), pencairan sebelum jatuh tempo hanya lewat fasilitas Early Redemption maksimal 50%.",
        "Pembelian hanya dibuka pada jadwal masa penawaran resmi Kemenkeu; kupon bulanan sebaiknya diinvestasikan ulang.",
      ],
    },
    {
      id: "deposito",
      name: "Deposito Berjangka Bank (IDR)",
      shortName: "Deposito Bank",
      category: "Perbankan",
      badge: "Kepastian Bunga Tetap",
      grossReturnPct: 4.75,
      taxRatePct: 20,
      taxType: "on_return",
      taxLabel: "20% Pajak Final Bunga (Saldo >Rp7,5 Jt)",
      feeRatePct: 0.1,
      feeLabel: "~0,1%/thn estimasi biaya admin/materai",
      riskLevel: "Sangat Rendah",
      liquidity: "Terikat Tenor (1–12 Bulan)",
      minInvestment: "Mulai Rp 1.000.000 – Rp 10.000.000",
      description:
        "Simpanan berjangka dengan tingkat bunga tetap yang disepakati di awal tenor. Cocok untuk dana parkir jangka pendek yang membutuhkan kepastian nominal jatuh tempo.",
      platforms: ["myBCA / Blu by BCA Digital", "Livin' by Mandiri", "Bank Jago", "SeaBank"],
      rules: [
        "Pencairan sebelum tanggal jatuh tempo umumnya dikenakan penalti break atau bunga berjalan tidak dibayarkan.",
        "Bunga deposito dikenakan PPh Final 20% secara otomatis oleh pihak bank.",
        "Dijamin LPS hingga Rp 2 miliar per nasabah per bank selama suku bunga tidak melebihi tingkat bunga penjaminan LPS.",
      ],
    },
  ],
  moderat: [
    {
      id: "rdpt",
      name: "Reksa Dana Pendapatan Tetap (RDPT)",
      shortName: "RD Pendapatan Tetap",
      category: "Reksa Dana",
      badge: "Inti Profil Moderat",
      grossReturnPct: 7.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.15,
      feeLabel: "~0,15%/thn estimasi biaya transaksi/platform",
      riskLevel: "Rendah – Menengah",
      liquidity: "T+2 s.d. T+3 Hari Bursa",
      minInvestment: "Mulai Rp 10.000 – Rp 100.000",
      description:
        "Mayoritas aset ditempatkan pada obligasi pemerintah dan korporasi berkualitas. Memberikan imbal hasil lebih tinggi dari pasar uang dengan gejolak yang jauh lebih terkendali dibanding saham.",
      platforms: ["Bibit", "Bareksa", "Ajaib", "IPOT"],
      rules: [
        "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana memerlukan waktu penyelesaian T+2 hingga T+3 hari kerja.",
        "Harga NAB dapat berfluktuasi saat suku bunga acuan BI berubah, terutama pada obligasi bertenor panjang.",
        "Bebas pajak final atas hasil pencairan bagi investor individu di Indonesia.",
      ],
    },
    {
      id: "rd-campuran",
      name: "Reksa Dana Campuran",
      shortName: "RD Campuran",
      category: "Reksa Dana",
      badge: "Pertumbuhan Seimbang",
      grossReturnPct: 9.5,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.25,
      feeLabel: "~0,25%/thn estimasi biaya beli/switching",
      riskLevel: "Menengah",
      liquidity: "T+2 s.d. T+3 Hari Bursa",
      minInvestment: "Mulai Rp 50.000 – Rp 100.000",
      description:
        "Mengombinasikan saham, obligasi, dan pasar uang dalam satu produk yang dikelola aktif oleh Manajer Investasi untuk menangkap peluang naik sekaligus meredam penurunan pasar.",
      platforms: ["Bibit", "Bareksa", "Tanamduit", "IPOT"],
      rules: [
        "Cut-off time transaksi NAB pukul 13.00 WIB setiap hari bursa.",
        "Alokasi antara saham dan obligasi bersifat dinamis sesuai pandangan Manajer Investasi terhadap kondisi ekonomi.",
        "Disarankan untuk horizon investasi minimal 3–5 tahun agar fluktuasi jangka pendek dapat teredam.",
      ],
    },
    {
      id: "kombinasi-sbn-indeks",
      name: "Kombinasi SBN Ritel (70%) + RD Indeks (30%)",
      shortName: "SBN + RD Indeks",
      category: "Portofolio Hibrida",
      badge: "Kupon + Compounding",
      grossReturnPct: 8.2,
      taxRatePct: 5.5,
      taxType: "on_return",
      taxLabel: "~5,5% Efektif (10% pada porsi kupon SBN)",
      feeRatePct: 0.1,
      feeLabel: "~0,1%/thn biaya administrasi rebalancing",
      riskLevel: "Menengah",
      liquidity: "Sebagian Harian / Sebagian Tenor SBN",
      minInvestment: "Mulai Rp 1.100.000",
      description:
        "Menggabungkan kepastian kupon rutin SBN Ritel sebagai jangkar stabilitas dengan Reksa Dana Indeks saham berbiaya rendah sebagai mesin akselerasi melawan inflasi.",
      platforms: ["SBN Online Bank Persepsi", "Bibit", "Bareksa", "Stockbit"],
      rules: [
        "Kupon SBN yang cair tiap bulan harus segera diinvestasikan ulang ke RD Indeks/RDPU agar efek compounding bekerja optimal.",
        "Porsi SBN mengikuti ketentuan minimum holding period, sedangkan RD Indeks mengikuti cut-off time 13.00 WIB.",
        "Perlu rebalancing berkala setiap 6 bulan agar bobot tidak terlalu condong ke salah satu aset.",
      ],
    },
  ],
  agresif: [
    {
      id: "rd-saham-indeks",
      name: "Reksa Dana Saham / Indeks (IDX30 / LQ45)",
      shortName: "RD Saham / Indeks",
      category: "Reksa Dana Ekuitas",
      badge: "Praktis & Terdiversifikasi",
      grossReturnPct: 12.0,
      taxRatePct: 0,
      taxType: "on_return",
      taxLabel: "0% (Bukan Objek Pajak PPh)",
      feeRatePct: 0.2,
      feeLabel: "~0,2%/thn estimasi biaya transaksi platform",
      riskLevel: "Tinggi",
      liquidity: "T+2 s.d. T+3 Hari Bursa",
      minInvestment: "Mulai Rp 10.000 – Rp 100.000",
      description:
        "Minimal 80% dana diinvestasikan pada kumpulan saham berkapitalisasi besar dan likuid di BEI. Cocok untuk memaksimalkan pertumbuhan jangka panjang tanpa harus memilih saham satuan.",
      platforms: ["Bibit", "Bareksa", "IPOT", "Makmur"],
      rules: [
        "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana memerlukan waktu T+2 hingga T+3 hari kerja.",
        "Fluktuasi harian cukup tinggi mengikuti pergerakan IHSG dan sentimen ekonomi makro.",
        "Sangat disarankan menggunakan strategi Dollar Cost Averaging (setor rutin bulanan) dan horizon >= 5 tahun.",
      ],
    },
    {
      id: "saham-bluechip",
      name: "Saham Blue Chip / ETF Ekuitas (BEI)",
      shortName: "Saham / ETF BEI",
      category: "Ekuitas Langsung",
      badge: "Potensi Return Tertinggi",
      grossReturnPct: 13.5,
      taxRatePct: 0.1,
      taxType: "on_transaction",
      taxLabel: "0,1% Pajak Final Penjualan Saham",
      feeRatePct: 0.4,
      feeLabel: "~0,4%/thn estimasi fee broker beli & jual",
      riskLevel: "Tinggi",
      liquidity: "T+2 Hari Bursa (Jam Bursa BEI)",
      minInvestment: "Mulai Rp 100.000 (kelipatan 1 lot = 100 lembar)",
      description:
        "Kepemilikan langsung saham perusahaan mapan berfundamental kuat atau ETF indeks di Bursa Efek Indonesia dengan potensi capital gain dan dividen tahunan.",
      platforms: ["Stockbit", "Ajaib", "IPOT", "Mirae Asset (M-Stock)"],
      rules: [
        "Wajib memiliki RDN (Rekening Dana Nasabah) atas nama pribadi; penyelesaian transaksi bursa berlaku T+2.",
        "Setiap transaksi jual saham di BEI dikenakan pajak final 0,1% dari nilai bruto transaksi + fee broker.",
        "Dividen saham dalam negeri bebas PPh Final selama diinvestasikan kembali di Indonesia sesuai aturan perpajakan berlaku (atau dilaporkan di SPT).",
      ],
    },
    {
      id: "kombinasi-agresif",
      name: "Portofolio Agresif 75% RD Saham + 25% RDPT/SBN",
      shortName: "75% Ekuitas + 25% Obligasi",
      category: "Portofolio Terkelola",
      badge: "Sesuai Alokasi Risiko",
      grossReturnPct: 10.8,
      taxRatePct: 2.5,
      taxType: "on_return",
      taxLabel: "~2,5% Efektif (campuran pajak kupon obligasi & RD 0%)",
      feeRatePct: 0.15,
      feeLabel: "~0,15%/thn estimasi biaya transaksi & rebalancing",
      riskLevel: "Tinggi (Terkendali)",
      liquidity: "T+2 s.d. T+3 Hari Bursa",
      minInvestment: "Mulai Rp 100.000",
      description:
        "Mengikuti persentase alokasi ideal profil Agresif (75% ekuitas, 25% penyangga obligasi/pasar uang) untuk menjaga amunisi saat pasar terkoreksi.",
      platforms: ["Bibit", "Bareksa", "Stockbit", "IPOT"],
      rules: [
        "Lakukan rebalancing setiap 6–12 bulan: jika saham melonjak >80%, pindahkan sebagian profit ke porsi obligasi/pasar uang.",
        "Jangan mencairkan porsi saham saat pasar terkoreksi >10% jika tujuan dana masih di atas 3 tahun.",
        "Perhatikan jam cut-off 13.00 WIB saat melakukan switching atau pencairan reksa dana.",
      ],
    },
  ],
};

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
    EVALUATION_SCHEDULES.find((s) => s.id === scheduleId) || EVALUATION_SCHEDULES[1]
  );
}
