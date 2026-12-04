/**
 * Database kuesioner 8 pertanyaan (3 dimensi risiko), 5 kategori profil risiko,
 * kategori tujuan keuangan, 7 jadwal evaluasi berkala, serta katalog 9 instrumen resmi OJK/Kemenkeu/BAPPEBTI.
 */

export const GOAL_CATEGORIES = [
  {
    id: "dana-darurat",
    label: "Dana Darurat",
    defaultYears: 2,
    defaultPriority: "kritis",
    note: "Mengutamakan likuiditas tinggi dan stabilitas nilai pokok.",
  },
  {
    id: "dana-pensiun",
    label: "Dana Pensiun",
    defaultYears: 20,
    defaultPriority: "kritis",
    note: "Horizon jangka panjang untuk menjaga standar hidup masa pensiun.",
  },
  {
    id: "pendidikan-anak",
    label: "Dana Pendidikan Anak",
    defaultYears: 10,
    defaultPriority: "kritis",
    note: "Membutuhkan kesiapan dana tepat waktu saat masuk jenjang sekolah/kuliah.",
  },
  {
    id: "beli-rumah",
    label: "Beli Rumah / Properti",
    defaultYears: 5,
    defaultPriority: "fleksibel",
    note: "Mengumpulkan DP atau pelunasan properti sesuai target harga masa depan.",
  },
  {
    id: "fire",
    label: "Kebebasan Finansial (FIRE)",
    defaultYears: 15,
    defaultPriority: "fleksibel",
    note: "Akumulasi aset produktif jangka panjang untuk menghasilkan passive income.",
  },
  {
    id: "kustom",
    label: "Tujuan Kustom",
    defaultYears: 5,
    defaultPriority: "fleksibel",
    note: "Rencana bebas sesuai target pribadi (modal usaha, ibadah, perjalanan, dll).",
  },
];

export const STEP_UP_OPTIONS = [
  { value: 0, label: "0% (Tetap)", desc: "Setoran nominal flat tiap bulan" },
  { value: 5, label: "+5% / thn", desc: "Kenaikan ringan mengikuti inflasi" },
  { value: 10, label: "+10% / thn", desc: "Selaras kenaikan gaji tahunan" },
  { value: 15, label: "+15% / thn", desc: "Akselerasi agresif awal karier" },
];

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

export const RISK_DIMENSIONS = {
  capacity: {
    key: "capacity",
    label: "Kapasitas Risiko (Finansial)",
    shortLabel: "Kapasitas Finansial",
    maxScore: 12,
    description:
      "Mengukur ketahanan arus kas, beban cicilan utang, dana darurat, dan panjang horizon waktu Anda.",
  },
  tolerance: {
    key: "tolerance",
    label: "Toleransi Risiko (Psikologis)",
    shortLabel: "Toleransi Psikologis",
    maxScore: 8,
    description:
      "Mengukur ketenangan mental saat portofolio berfluktuasi -20% serta pengalaman investasi sebelumnya.",
  },
  need: {
    key: "need",
    label: "Kebutuhan Return & Literasi",
    shortLabel: "Kebutuhan Return",
    maxScore: 12,
    description:
      "Mengukur pemahaman instrumen, target pertumbuhan vs proteksi modal, dan fleksibilitas likuiditas.",
  },
};

export const RISK_QUESTIONS = [
  {
    id: "horizon",
    dimension: "capacity",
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
    dimension: "tolerance",
    category: "Reaksi Penurunan -20%",
    question:
      "Jika nilai portofolio investasi Anda tiba-tiba turun 20% dalam beberapa bulan akibat gejolak pasar, apa reaksi pertama Anda?",
    options: [
      {
        label:
          "Langsung mencairkan seluruh dana agar kerugian tidak semakin membesar.",
        score: 1,
      },
      {
        label:
          "Merasa sangat cemas dan memindahkan sebagian besar dana ke instrumen lebih aman.",
        score: 2,
      },
      {
        label:
          "Tetap tenang, menahan investasi yang ada, dan menunggu pasar pulih.",
        score: 3,
      },
      {
        label:
          "Melihatnya sebagai peluang diskon untuk menambah pembelian (top up) secara disiplin.",
        score: 4,
      },
    ],
  },
  {
    id: "experience",
    dimension: "tolerance",
    category: "Pengalaman Investasi",
    question:
      "Bagaimana rekam jejak pengalaman Anda berinvestasi di instrumen pasar keuangan selama ini?",
    options: [
      {
        label:
          "Belum pernah berinvestasi; baru terbiasa dengan tabungan atau deposito bank.",
        score: 1,
      },
      {
        label:
          "Pernah mencoba reksa dana pasar uang, emas, atau SBN Ritel dalam 1–2 tahun terakhir.",
        score: 2,
      },
      {
        label:
          "Sudah rutin berinvestasi >2 tahun di reksa dana obligasi, campuran, atau emas.",
        score: 3,
      },
      {
        label:
          "Berpengalaman melewati siklus naik-turun saham/indeks ekuitas lebih dari 3 tahun.",
        score: 4,
      },
    ],
  },
  {
    id: "debt",
    dimension: "capacity",
    category: "Porsi Utang / Cicilan",
    question:
      "Berapa besar porsi total cicilan utang produktif/konsumtif (KPR, kredit, dll) terhadap penghasilan bulanan Anda?",
    options: [
      {
        label:
          "Di atas 40% penghasilan — ruang arus kas bulanan saat ini sangat ketat.",
        score: 1,
      },
      {
        label:
          "Antara 25% hingga 40% penghasilan — perlu kehati-hatian menjaga arus kas.",
        score: 2,
      },
      {
        label:
          "Antara 10% hingga 25% penghasilan — arus kas masih cukup longgar.",
        score: 3,
      },
      {
        label:
          "Di bawah 10% atau bebas utang — hampir seluruh surplus siap diinvestasikan.",
        score: 4,
      },
    ],
  },
  {
    id: "stability",
    dimension: "capacity",
    category: "Stabilitas Pendapatan",
    question:
      "Bagaimana kondisi kestabilan sumber penghasilan dan kecukupan dana darurat Anda saat ini?",
    options: [
      {
        label:
          "Penghasilan tidak menentu dan dana darurat belum terbentuk minimal 3 bulan pengeluaran.",
        score: 1,
      },
      {
        label:
          "Penghasilan cukup stabil, namun dana darurat baru mencukupi 1–3 bulan pengeluaran.",
        score: 2,
      },
      {
        label:
          "Penghasilan tetap/terukur dengan dana darurat aman sebesar 4–6 bulan pengeluaran.",
        score: 3,
      },
      {
        label:
          "Penghasilan sangat stabil/diversifikasi dengan dana darurat >6 bulan pengeluaran.",
        score: 4,
      },
    ],
  },
  {
    id: "literacy",
    dimension: "need",
    category: "Literasi Instrumen",
    question:
      "Sejauh mana pemahaman Anda tentang cara kerja risiko, pajak, dan fluktuasi instrumen investasi?",
    options: [
      {
        label:
          "Masih pemula dan hanya memahami bunga tetap seperti tabungan atau deposito.",
        score: 1,
      },
      {
        label:
          "Memahami konsep inflasi, NAB reksa dana pasar uang, serta kupon SBN Ritel.",
        score: 2,
      },
      {
        label:
          "Memahami hubungan suku bunga terhadap obligasi, diversifikasi portofolio, dan expense ratio.",
        score: 3,
      },
      {
        label:
          "Memahami valuasi saham, indeks ekuitas (IHSG/LQ45), drawdown, dan rebalancing aset.",
        score: 4,
      },
    ],
  },
  {
    id: "priority",
    dimension: "need",
    category: "Tujuan Utama",
    question:
      "Apa fokus utama yang paling Anda kejar dari dana investasi ini?",
    options: [
      {
        label:
          "Proteksi nilai pokok 100% — tidak ingin melihat saldo pernah turun di bawah modal setor.",
        score: 1,
      },
      {
        label:
          "Pendapatan stabil sedikit di atas inflasi dengan gejolak harian yang minimal.",
        score: 2,
      },
      {
        label:
          "Keseimbangan antara perlindungan nilai dan pertumbuhan aset jangka menengah.",
        score: 3,
      },
      {
        label:
          "Pertumbuhan aset agresif maksimal jangka panjang untuk mengalahkan inflasi secara jauh.",
        score: 4,
      },
    ],
  },
  {
    id: "liquidity",
    dimension: "need",
    category: "Likuiditas Mendadak",
    question:
      "Seberapa besar kemungkinan Anda membutuhkan pencairan mendadak dari dana investasi ini sebelum target tercapai?",
    options: [
      {
        label:
          "Sangat mungkin sewaktu-waktu — dana harus selalu siap dicairkan dalam hitungan hari.",
        score: 1,
      },
      {
        label:
          "Cukup mungkin jika ada kebutuhan keluarga mendesak dalam 1–2 tahun ke depan.",
        score: 2,
      },
      {
        label:
          "Kemungkinan kecil karena sudah ada pos dana darurat terpisah.",
        score: 3,
      },
      {
        label:
          "Hampir nol — dana ini murni dana dingin yang tidak akan disentuh hingga target tercapai.",
        score: 4,
      },
    ],
  },
];

export const RISK_PROFILES = {
  "sangat-konservatif": {
    key: "sangat-konservatif",
    name: "Sangat Konservatif",
    tagline: "Prioritas Keamanan Pokok Maksimal & Likuiditas Cepat",
    scoreRange: "8 – 12",
    benchmarkNetReturnPct: 5.0,
    benchmarkLabel: "Acuan Sangat Konservatif (~5,0% bersih/thn)",
    description:
      "Anda mengutamakan perlindungan modal utama nyaris tanpa fluktuasi negatif serta kesiapan pencairan cepat. Portofolio difokuskan pada instrumen pasar uang dan simpanan berjaminan.",
    rebalanceRule:
      "Pantau jatuh tempo deposito dan likuiditas harian setiap 3 bulan; pastikan suku bunga tidak melampaui batas penjaminan LPS.",
    colorScheme: {
      badgeBg: "bg-[#E6F4F4]",
      badgeText: "text-[#0D7377]",
      badgeBorder: "border-[#B8DFDF]",
      accentBar: "bg-[#0D7377]",
    },
    allocation: [
      { label: "Reksa Dana Pasar Uang (RDPU)", percentage: 65, color: "#0D7377" },
      { label: "Deposito Bank (LPS)", percentage: 25, color: "#14B8A6" },
      { label: "SBN Ritel Pendek", percentage: 10, color: "#1E293B" },
    ],
  },
  konservatif: {
    key: "konservatif",
    name: "Konservatif",
    tagline: "Fokus Perlindungan Modal & Imbal Hasil Stabil",
    scoreRange: "13 – 17",
    benchmarkNetReturnPct: 5.8,
    benchmarkLabel: "Acuan Konservatif (~5,8% bersih/thn)",
    description:
      "Anda mengutamakan kestabilan nilai investasi dengan porsi kecil di obligasi negara yang dijamin APBN untuk menjaga daya beli di atas tabungan biasa.",
    rebalanceRule:
      "Lakukan peninjauan tiap 6 bulan untuk menginvestasikan ulang kupon SBN Ritel ke RDPU agar efek compounding tetap berjalan.",
    colorScheme: {
      badgeBg: "bg-[#E6F4F4]",
      badgeText: "text-[#0D7377]",
      badgeBorder: "border-[#B8DFDF]",
      accentBar: "bg-[#0D7377]",
    },
    allocation: [
      { label: "Reksa Dana Pasar Uang", percentage: 50, color: "#0D7377" },
      { label: "SBN Ritel (ORI/SBR/SR/ST)", percentage: 35, color: "#14B8A6" },
      { label: "Deposito Bank", percentage: 15, color: "#1E293B" },
    ],
  },
  moderat: {
    key: "moderat",
    name: "Moderat",
    tagline: "Keseimbangan Pertumbuhan & Stabilitas Nilai",
    scoreRange: "18 – 22",
    benchmarkNetReturnPct: 7.8,
    benchmarkLabel: "Acuan Moderat (~7,8% bersih/thn)",
    description:
      "Anda bersedia menerima fluktuasi nilai portofolio dalam batas wajar demi mendapatkan imbal hasil yang mampu melampaui inflasi secara konsisten untuk tujuan jangka menengah.",
    rebalanceRule:
      "Rebalance setiap 6 bulan apabila bobot pendapatan tetap atau campuran bergeser lebih dari ±5% dari target awal.",
    colorScheme: {
      badgeBg: "bg-[#F4F9F9]",
      badgeText: "text-[#0D7377]",
      badgeBorder: "border-[#B8DFDF]",
      accentBar: "bg-[#0D7377]",
    },
    allocation: [
      { label: "Obligasi / RDPT / SBN", percentage: 50, color: "#1E293B" },
      { label: "RD Campuran / Emas", percentage: 30, color: "#0D7377" },
      { label: "Pasar Uang (RDPU)", percentage: 20, color: "#14B8A6" },
    ],
  },
  "moderat-agresif": {
    key: "moderat-agresif",
    name: "Moderat-Agresif",
    tagline: "Orientasi Pertumbuhan Terukur dengan Penyangga Obligasi",
    scoreRange: "23 – 27",
    benchmarkNetReturnPct: 9.6,
    benchmarkLabel: "Acuan Moderat-Agresif (~9,6% bersih/thn)",
    description:
      "Anda siap menghadapi fluktuasi pasar menengah-tinggi untuk mengejar pertumbuhan modal di atas inflasi dalam jangka >5 tahun, namun tetap mempertahankan penyangga pendapatan tetap.",
    rebalanceRule:
      "Rebalance setiap 6–12 bulan: saat porsi ekuitas melonjak >5% di atas target, kunci sebagian profit ke obligasi/pasar uang.",
    colorScheme: {
      badgeBg: "bg-[#FFF5F2]",
      badgeText: "text-[#C24B31]",
      badgeBorder: "border-[#FAD2C8]",
      accentBar: "bg-[#E06D53]",
    },
    allocation: [
      { label: "RD Indeks / Saham", percentage: 50, color: "#0D7377" },
      { label: "RDPT / SBN / Obligasi", percentage: 35, color: "#1E293B" },
      { label: "Emas / Pasar Uang", percentage: 15, color: "#E06D53" },
    ],
  },
  agresif: {
    key: "agresif",
    name: "Agresif",
    tagline: "Fokus Pertumbuhan Modal Maksimal Jangka Panjang",
    scoreRange: "28 – 32",
    benchmarkNetReturnPct: 11.5,
    benchmarkLabel: "Acuan Agresif (~11,5% bersih/thn)",
    description:
      "Anda memiliki kapasitas finansial dan ketahanan psikologis tinggi menghadapi gejolak pasar -20% demi memaksimalkan efek compounding ekuitas jangka panjang.",
    rebalanceRule:
      "Rebalance tahunan atau saat deviasi aset >7%; manfaatkan momentum koreksi besar untuk top-up bertahap dari amunisi pasar uang.",
    colorScheme: {
      badgeBg: "bg-[#FFF5F2]",
      badgeText: "text-[#C24B31]",
      badgeBorder: "border-[#FAD2C8]",
      accentBar: "bg-[#E06D53]",
    },
    allocation: [
      { label: "Saham / RD Saham & Indeks", percentage: 75, color: "#0D7377" },
      { label: "SBN / RDPT Penyangga", percentage: 15, color: "#14B8A6" },
      { label: "Emas / Pasar Uang", percentage: 10, color: "#E06D53" },
    ],
  },
};

export const PROFILE_TIER_ORDER = [
  "sangat-konservatif",
  "konservatif",
  "moderat",
  "moderat-agresif",
  "agresif",
];

export const OJK_VERIFICATION_NOTE =
  "Pastikan selalu memverifikasi status izin resmi perusahaan efek, APERD, bank, maupun manajer investasi melalui Kontak Resmi OJK 157 (Telepon/WhatsApp 081-157-157-157) atau situs resmi ojk.go.id / waspadainvestasi.ojk.go.id sebelum menyetorkan dana.";

export const ALL_INSTRUMENTS = [
  {
    id: "rdpu",
    name: "Reksa Dana Pasar Uang (RDPU)",
    shortName: "RD Pasar Uang",
    category: "Reksa Dana Pasar Uang",
    badge: "Likuid & Bebas Pajak",
    recommendedProfiles: ["sangat-konservatif", "konservatif", "moderat"],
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
    mainRisk: "Penurunan suku bunga deposito acuan (return melandai)",
    liquidity: "Cair Cepat T+1 s.d. T+2 Hari Bursa (maks. T+7 POJK)",
    liquidityTier: "fast",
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
      "Perhatikan cut-off time transaksi pukul 13.00 WIB hari bursa; pencairan maksimal T+7 hari bursa sesuai POJK.",
      "Baca Prospektus & Fund Fact Sheet untuk memeriksa komposisi portofolio dan Bank Kustodian.",
      "Bukan simpanan bank sehingga tidak dijamin LPS, namun aset disimpan terpisah di Bank Kustodian di bawah pengawasan OJK.",
    ],
    rules: [
      "Cut-off time transaksi pukul 13.00 WIB pada hari bursa; pencairan umumnya T+1 s.d. T+2.",
      "Hasil investasi reksa dana bukan objek pajak PPh (0%), cukup dilaporkan sebagai harta di SPT Tahunan.",
    ],
  },
  {
    id: "deposito",
    name: "Deposito Bank Digital / Umum (LPS)",
    shortName: "Deposito Bank",
    category: "Perbankan",
    badge: "Kepastian Bunga Tetap",
    recommendedProfiles: ["sangat-konservatif", "konservatif"],
    exampleProducts: [
      "Deposito Berjangka Bank Umum BUMN/Swasta",
      "Deposito Bank Digital Peserta Penjaminan LPS",
    ],
    grossReturnPct: 4.85,
    taxRatePct: 20,
    taxType: "on_return",
    taxLabel: "20% PPh Final Bunga (>Rp7,5 Jt)",
    feeRatePct: 0,
    feeLabel: "0% biaya pengelolaan",
    riskLevel: "Sangat Rendah",
    mainRisk: "Penalti break jika dicairkan sebelum jatuh tempo & pajak bunga 20%",
    liquidity: "Jangka Menengah/Tenor (1–12 bln; cair cepat via digital dengan syarat)",
    liquidityTier: "long",
    minInvestment: "Mulai Rp 1.000.000 (Digital) / Rp 5.000.000 (Umum)",
    minInvestmentAmount: 1000000,
    description:
      "Simpanan berjangka di Bank Umum atau Bank Digital berizin OJK dengan tingkat bunga tetap. Dijamin LPS hingga Rp2 miliar per nasabah per bank selama mematuhi tingkat bunga penjaminan LPS.",
    platforms: [
      "myBCA / Blu (PT Bank Central Asia / PT BCA Digital — OJK & LPS)",
      "Livin' by Mandiri (PT Bank Mandiri Tbk — OJK & LPS)",
      "Bank Jago (PT Bank Jago Tbk — OJK & LPS)",
      "SeaBank (PT Bank Seabank Indonesia — OJK & LPS)",
    ],
    requirements: [
      "Memiliki rekening tabungan aktif di Bank Umum/Digital berizin OJK dan peserta penjaminan LPS.",
      "Dana terkunci sesuai tenor pilihan (1–12 bulan); pencairan sebelum jatuh tempo berpotensi penalti.",
      "Pastikan suku bunga tidak melebihi Tingkat Bunga Penjaminan LPS agar simpanan <=Rp2 miliar tetap dijamin.",
      "Bunga deposito otomatis dipotong PPh Final 20% untuk total simpanan di atas Rp7.500.000.",
    ],
    rules: [
      "Bunga dikenakan PPh Final 20% untuk saldo total >Rp7,5 juta.",
      "Cocok untuk dana parkir tenor pasti 1–12 bulan.",
    ],
  },
  {
    id: "sbn-ritel",
    name: "Surat Berharga Negara Ritel (ORI / SBR / SR / ST)",
    shortName: "SBN Ritel",
    category: "Surat Berharga Negara",
    badge: "Dijamin UU APBN 100%",
    recommendedProfiles: ["sangat-konservatif", "konservatif", "moderat"],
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
    mainRisk: "Minimum holding period awal & risiko harga pasar sekunder (ORI/SR)",
    liquidity: "Jangka Menengah (Pasar Sekunder T+2 ORI/SR / Early Redemption SBR/ST)",
    liquidityTier: "long",
    minInvestment: "Mulai Rp 1.000.000",
    minInvestmentAmount: 1000000,
    description:
      "Surat utang resmi terbitan Kementerian Keuangan RI dengan kupon bulanan stabil. Pokok dan kuponnya dijamin 100% oleh Undang-Undang APBN dengan pajak final lebih ringan (10%).",
    platforms: [
      "Bibit (PT Bibit Tumbuh Bersama — Mitra Distribusi Kemenkeu)",
      "Bareksa (PT Bareksa Portal Investasi — Mitra Distribusi Kemenkeu)",
      "Tanamduit (PT Star Mercato Capitale — Mitra Distribusi Kemenkeu)",
      "Bank Persepsi SBN Resmi (BCA / Mandiri / BNI / BRI)",
    ],
    requirements: [
      "WNI pemilik e-KTP dengan SID (Single Investor Identification) serta rekening bank aktif.",
      "Pemesanan hanya dapat dilakukan saat masa penawaran resmi Kementerian Keuangan melalui Midis resmi.",
      "Mematuhi minimum holding period sebelum ORI/SR dijual di pasar sekunder atau pengajuan Early Redemption maks. 50% (SBR/ST).",
      "Kupon bulanan dikenakan PPh Final 10% secara otomatis.",
    ],
    rules: [
      "Pajak final kupon SBN sebesar 10%, lebih ringan dibanding deposito 20%.",
      "Sangat cocok dipegang hingga jatuh tempo (2–6 tahun).",
    ],
  },
  {
    id: "rdpt",
    name: "Reksa Dana Pendapatan Tetap (RDPT)",
    shortName: "RD Pendapatan Tetap",
    category: "Reksa Dana Pendapatan Tetap",
    badge: "Inti Profil Moderat",
    recommendedProfiles: ["konservatif", "moderat", "moderat-agresif"],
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
    mainRisk: "Fluktuasi harga NAB saat suku bunga acuan BI naik",
    liquidity: "Cair Cepat T+2 s.d. T+4 Hari Bursa (maks. T+7 POJK)",
    liquidityTier: "fast",
    minInvestment: "Mulai Rp 100.000",
    minInvestmentAmount: 100000,
    description:
      "Mayoritas aset (>=80%) ditempatkan pada obligasi pemerintah dan korporasi berkualitas. Memberikan imbal hasil lebih tinggi dari pasar uang dengan gejolak terkendali dan bebas PPh (0%).",
    platforms: [
      "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
      "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
      "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
      "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
    ],
    requirements: [
      "Registrasi akun APERD berizin OJK dengan e-KTP dan rekening bank pribadi.",
      "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa sesuai POJK.",
      "Cermati isi Fund Fact Sheet dan Prospektus terutama durasi obligasi dan peringkat kredit penerbit.",
      "Bukan objek pajak PPh (0%) bagi pemegang unit penyertaan.",
    ],
    rules: [
      "Ideal untuk jangka menengah 2–5 tahun dengan volatilitas rendah–menengah.",
      "Bukan objek pajak penghasilan (PPh 0%).",
    ],
  },
  {
    id: "obligasi-korporasi",
    name: "Obligasi Negara FR & Obligasi Korporasi",
    shortName: "Obligasi FR / Korporasi",
    category: "Efek Bersifat Utang",
    badge: "Kupon Menengah-Tinggi",
    recommendedProfiles: ["moderat", "moderat-agresif"],
    exampleProducts: [
      "Obligasi Negara Fixed Rate (FR0096 / FR0100 / FR0101)",
      "Obligasi Korporasi Rating AA–AAA (BUMN/Perbankan)",
    ],
    grossReturnPct: 7.9,
    taxRatePct: 10,
    taxType: "on_return",
    taxLabel: "10% PPh Final Kupon & Capital Gain",
    feeRatePct: 0.2,
    feeLabel: "~0,2%/thn spread harga & kustodian",
    riskLevel: "Menengah",
    mainRisk: "Risiko durasi harga pasar & risiko gagal bayar penerbit korporasi",
    liquidity: "Cair T+2 Hari Bursa via Pasar Sekunder",
    liquidityTier: "fast",
    minInvestment: "Mulai Rp 1.000.000",
    minInvestmentAmount: 1000000,
    description:
      "Surat utang pemerintah seri Fixed Rate (FR) atau korporasi berperingkat kredit tinggi dengan kupon tetap berkala dan peluang capital gain di pasar sekunder.",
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
      "Kupon dan selisih jual obligasi dikenakan PPh Final sebesar 10%.",
    ],
    rules: [
      "Penyelesaian pasar sekunder T+2 hari bursa ditambah bunga berjalan (accrued interest).",
      "Jika dipegang hingga jatuh tempo (hold to maturity), pokok dibayar penuh 100% oleh penerbit.",
    ],
  },
  {
    id: "rd-campuran",
    name: "Reksa Dana Campuran",
    shortName: "RD Campuran",
    category: "Reksa Dana Campuran",
    badge: "Pertumbuhan Seimbang",
    recommendedProfiles: ["moderat", "moderat-agresif"],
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
    mainRisk: "Drawdown menengah saat pasar saham & obligasi melemah bersamaan",
    liquidity: "Cair T+2 s.d. T+5 Hari Bursa (maks. T+7 POJK)",
    liquidityTier: "fast",
    minInvestment: "Mulai Rp 100.000",
    minInvestmentAmount: 100000,
    description:
      "Mengombinasikan saham, obligasi, dan pasar uang dalam satu produk yang dikelola aktif oleh Manajer Investasi untuk menyeimbangkan peluang pertumbuhan dan peredam gejolak.",
    platforms: [
      "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
      "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
      "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
      "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
    ],
    requirements: [
      "Akun terverifikasi e-KTP di platform APERD resmi yang diawasi OJK.",
      "Order sebelum pukul 13.00 WIB memakai NAB hari bursa berjalan; pencairan maksimal T+7 hari bursa.",
      "Wajib membaca Prospektus untuk mengetahui rentang bobot maksimal saham vs obligasi.",
      "Optimal untuk horizon investasi minimal 3–5 tahun.",
    ],
    rules: [
      "Alokasi antara saham dan obligasi bersifat dinamis sesuai strategi Manajer Investasi.",
      "Reksa dana bukan merupakan objek pajak penghasilan (PPh 0%).",
    ],
  },
  {
    id: "emas-logam-mulia",
    name: "Emas Batangan / Digital (OJK & BAPPEBTI)",
    shortName: "Emas / Logam Mulia",
    category: "Komoditas & Lindung Nilai",
    badge: "Pelindung Inflasi",
    recommendedProfiles: ["konservatif", "moderat", "moderat-agresif"],
    exampleProducts: [
      "Tabungan Emas PT Pegadaian",
      "Emas Batangan Antam (CertiEye) / UBS",
    ],
    grossReturnPct: 8.2,
    taxRatePct: 0.25,
    taxType: "on_transaction",
    taxLabel: "0,25% PPh 22 Pembelian (ber-NPWP)",
    feeRatePct: 1.5,
    feeLabel: "~1,5%/thn amortisasi spread beli-buyback",
    riskLevel: "Menengah",
    mainRisk: "Spread harga beli vs buyback awal lebar (5%–8%) & fluktuasi kurs USD",
    liquidity: "Jangka Panjang (Instan Digital; optimal >=3 thn untuk tutup spread)",
    liquidityTier: "long",
    minInvestment: "Mulai Rp 10.000 (Digital) / Rp 1.500.000 (Fisik 1gr)",
    minInvestmentAmount: 10000,
    description:
      "Aset komoditas safe haven untuk menjaga daya beli jangka panjang terhadap inflasi dan pelemahan nilai tukar, tersedia melalui PT Pegadaian (OJK) maupun pedagang fisik emas digital berizin BAPPEBTI.",
    platforms: [
      "Pegadaian Digital (PT Pegadaian — Berizin & Diawasi OJK)",
      "Brankas LM Antam (PT Aneka Tambang Tbk — Fisik/Brankas Resmi)",
      "Bareksa Emas (Mitra Emas Fisik Digital — Diawasi BAPPEBTI)",
    ],
    requirements: [
      "Registrasi e-KTP & NPWP pada PT Pegadaian (diawasi OJK) atau pedagang fisik emas digital berizin BAPPEBTI.",
      "Pahami selisih harga beli dan harga buyback (spread) 5%–8% sehingga kurang ideal untuk jangka <2 tahun.",
      "Cetak emas fisik dikenakan biaya cetak sesuai pecahan gramasi.",
      "Pastikan penyedia memiliki cadangan emas fisik teraudit 1:1.",
    ],
    rules: [
      "Optimal disimpan jangka >=3–5 tahun agar kenaikan harga melampaui spread awal.",
      "Pembelian emas batangan dikenakan PPh 22 0,25% bagi pemilik NPWP.",
    ],
  },
  {
    id: "rd-saham-indeks",
    name: "Reksa Dana Indeks & Saham (IDX30 / LQ45)",
    shortName: "RD Indeks / Saham",
    category: "Reksa Dana Ekuitas",
    badge: "Terdiversifikasi & 0% Pajak",
    recommendedProfiles: ["moderat-agresif", "agresif"],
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
    mainRisk: "Volatilitas tinggi & potensi drawdown >20% dalam jangka pendek",
    liquidity: "Jangka Panjang (Cair T+2 s.d. T+7 Hari Bursa; optimal >=5 thn)",
    liquidityTier: "long",
    minInvestment: "Mulai Rp 100.000",
    minInvestmentAmount: 100000,
    description:
      "Minimal 80% dana diinvestasikan pada kumpulan saham berkapitalisasi besar dan likuid di BEI. Memaksimalkan pertumbuhan jangka panjang secara terdiversifikasi dan bebas PPh (0%).",
    platforms: [
      "Bibit (PT Bibit Tumbuh Bersama — APERD berizin OJK)",
      "Bareksa (PT Bareksa Portal Investasi — APERD berizin OJK)",
      "Makmur (PT Inovasi Finansial Teknologi — APERD berizin OJK)",
      "Tanamduit (PT Star Mercato Capitale — APERD berizin OJK)",
    ],
    requirements: [
      "Akun terverifikasi e-KTP di APERD resmi berizin OJK serta rekening bank pribadi.",
      "Cut-off time NAB pukul 13.00 WIB hari bursa; pencairan dana maksimal T+7 hari bursa sesuai POJK.",
      "Baca Prospektus & Fund Fact Sheet untuk memeriksa expense ratio dan 10 saham terbesar.",
      "Sangat dianjurkan menggunakan strategi setor rutin (DCA) untuk horizon >=5 tahun.",
    ],
    rules: [
      "Fluktuasi harian mengikuti IHSG; sangat cocok untuk strategi Dollar Cost Averaging jangka panjang.",
      "Bukan objek pajak penghasilan (PPh 0%).",
    ],
  },
  {
    id: "saham-bluechip",
    name: "Saham Blue Chip & ETF (Bursa Efek Indonesia)",
    shortName: "Saham Blue Chip BEI",
    category: "Ekuitas Langsung",
    badge: "Potensi Return Tertinggi",
    recommendedProfiles: ["moderat-agresif", "agresif"],
    exampleProducts: [
      "Saham Blue Chip (BBCA, BMRI, BBRI, TLKM)",
      "ETF Indeks LQ45 / IDX30",
    ],
    grossReturnPct: 13.5,
    taxRatePct: 0.1,
    taxType: "on_transaction",
    taxLabel: "0,1% PPh Final Penjualan Saham (Bruto)",
    feeRatePct: 0.4,
    feeLabel: "~0,4%/thn estimasi fee broker (beli ~0,15% & jual ~0,25%)",
    riskLevel: "Tinggi",
    mainRisk: "Risiko spesifik emiten, volatilitas harian tinggi & drawdown pasar",
    liquidity: "Cair Cepat T+2 Hari Bursa (Jam Bursa BEI 09.00–16.00 WIB)",
    liquidityTier: "fast",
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
      "Wajib membuka Rekening Dana Nasabah (RDN) dan memiliki SID/SRE melalui Anggota Bursa berizin OJK.",
      "Melampirkan e-KTP aktif, NPWP (disarankan), dan rekening bank lokal pribadi.",
      "Pembelian minimal 1 lot (100 lembar saham); penyelesaian dana transaksi bursa T+2 hari bursa.",
      "Setiap penjualan dikenakan PPh Final 0,1% dari nilai bruto penjualan + brokerage fee.",
    ],
    rules: [
      "Penjualan saham di BEI dikenakan PPh Final 0,1% bruto + fee broker.",
      "Dividen dalam negeri bebas PPh Final (0%) jika diinvestasikan kembali di Indonesia sesuai ketentuan.",
    ],
  },
];

// Backward-compatible mapping by 5 profile keys
export const INSTRUMENTS_BY_PROFILE = PROFILE_TIER_ORDER.reduce((acc, key) => {
  acc[key] = ALL_INSTRUMENTS.filter((inst) =>
    inst.recommendedProfiles.includes(key)
  );
  return acc;
}, {});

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
 * Menghasilkan peta urutan skor opsi jawaban teracak untuk seluruh 8 pertanyaan kuesioner.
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
 * Memvalidasi apakah objek orderMap dari localStorage memiliki struktur & skor lengkap (1..4) untuk ke-8 pertanyaan.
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
 * Mengembalikan daftar opsi jawaban sesuai urutan acak dengan menjaga skor asli tiap objek.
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
 * Menghitung total skor 8 pertanyaan + breakdown 3 sub-skor dimensi + penyesuaian prioritas tujuan.
 * Jika goalPriority === 'kritis', toleransi risiko diturunkan maksimal 1 tingkat untuk menjaga keamanan target.
 */
export function calculateRiskProfile(answers = {}, goalPriority = "fleksibel") {
  let capacityScore = 0;
  let toleranceScore = 0;
  let needScore = 0;
  let answeredCount = 0;

  RISK_QUESTIONS.forEach((q) => {
    const val = Number(answers?.[q.id]);
    if (Number.isFinite(val) && val >= 1 && val <= 4) {
      answeredCount += 1;
      if (q.dimension === "capacity") capacityScore += val;
      else if (q.dimension === "tolerance") toleranceScore += val;
      else needScore += val;
    }
  });

  // Jika user belum mengisi lengkap (mode bebas akses antar-menu), gunakan nilai netral 2.5 per item yang kosong untuk estimasi sementara jika perlu, atau skor aktual
  const totalScore = capacityScore + toleranceScore + needScore;
  const maxScore = RISK_QUESTIONS.length * 4; // 32
  const isComplete = answeredCount === RISK_QUESTIONS.length;

  // Untuk navigasi bebas sebelum kuesioner selesai, jika answeredCount === 0 default ke moderat (18) agar preview konsisten
  const effectiveScoreForTier = isComplete
    ? totalScore
    : answeredCount > 0
    ? Math.round((totalScore / answeredCount) * RISK_QUESTIONS.length)
    : 20;

  let rawProfileKey = "moderat";
  if (effectiveScoreForTier <= 12) rawProfileKey = "sangat-konservatif";
  else if (effectiveScoreForTier <= 17) rawProfileKey = "konservatif";
  else if (effectiveScoreForTier <= 22) rawProfileKey = "moderat";
  else if (effectiveScoreForTier <= 27) rawProfileKey = "moderat-agresif";
  else rawProfileKey = "agresif";

  let profileKey = rawProfileKey;
  let isPriorityModerated = false;

  if (goalPriority === "kritis") {
    const rawIdx = PROFILE_TIER_ORDER.indexOf(rawProfileKey);
    if (rawIdx >= 3) {
      profileKey = PROFILE_TIER_ORDER[rawIdx - 1];
      isPriorityModerated = true;
    }
  }

  return {
    totalScore,
    maxScore,
    answeredCount,
    totalQuestions: RISK_QUESTIONS.length,
    isComplete,
    rawProfileKey,
    profileKey,
    isPriorityModerated,
    goalPriority,
    profile: RISK_PROFILES[profileKey],
    rawProfile: RISK_PROFILES[rawProfileKey],
    dimensions: {
      capacity: {
        ...RISK_DIMENSIONS.capacity,
        score: capacityScore,
        pct: Math.round((capacityScore / RISK_DIMENSIONS.capacity.maxScore) * 100),
      },
      tolerance: {
        ...RISK_DIMENSIONS.tolerance,
        score: toleranceScore,
        pct: Math.round((toleranceScore / RISK_DIMENSIONS.tolerance.maxScore) * 100),
      },
      need: {
        ...RISK_DIMENSIONS.need,
        score: needScore,
        pct: Math.round((needScore / RISK_DIMENSIONS.need.maxScore) * 100),
      },
    },
  };
}

export function getInstrumentsForProfile(profileKey) {
  return INSTRUMENTS_BY_PROFILE[profileKey] || ALL_INSTRUMENTS;
}

export function getInstrumentById(profileKey, instrumentId) {
  const direct = ALL_INSTRUMENTS.find((item) => item.id === instrumentId);
  if (direct) return direct;
  const list = getInstrumentsForProfile(profileKey);
  return list[0] || ALL_INSTRUMENTS[0];
}

/**
 * Menghitung profil efektif produk/portofolio gabungan (1 produk utama atau mix 2-3 instrumen = 100%).
 */
export function resolvePortfolioSelection({
  profileKey,
  selectionMode = "single",
  selectedInstrumentId = "",
  portfolioMix = [],
}) {
  const fallback = getInstrumentById(profileKey, selectedInstrumentId);

  if (selectionMode !== "mix" || !Array.isArray(portfolioMix) || portfolioMix.length === 0) {
    return {
      isMix: false,
      items: [{ instrument: fallback, weightPct: 100 }],
      effectiveInstrument: fallback,
    };
  }

  const validEntries = portfolioMix
    .map((entry) => ({
      instrument: ALL_INSTRUMENTS.find((i) => i.id === entry.instrumentId),
      weightPct: Math.max(0, Math.min(100, Number(entry.weightPct) || 0)),
    }))
    .filter((entry) => entry.instrument && entry.weightPct > 0);

  if (validEntries.length === 0) {
    return {
      isMix: false,
      items: [{ instrument: fallback, weightPct: 100 }],
      effectiveInstrument: fallback,
    };
  }

  const totalWeight = validEntries.reduce((s, e) => s + e.weightPct, 0);
  const normalized = validEntries.map((e) => ({
    instrument: e.instrument,
    weightPct: (e.weightPct / totalWeight) * 100,
  }));

  if (normalized.length === 1) {
    return {
      isMix: false,
      items: [{ instrument: normalized[0].instrument, weightPct: 100 }],
      effectiveInstrument: normalized[0].instrument,
    };
  }

  let weightedGross = 0;
  let weightedTaxDrag = 0;
  let weightedFee = 0;
  let maxMinInvestment = 0;
  const platformSet = new Set();
  const ruleSet = new Set();

  normalized.forEach(({ instrument, weightPct }) => {
    const w = weightPct / 100;
    const taxDrag =
      instrument.taxType === "on_transaction"
        ? instrument.taxRatePct
        : instrument.grossReturnPct * (instrument.taxRatePct / 100);
    weightedGross += instrument.grossReturnPct * w;
    weightedTaxDrag += taxDrag * w;
    weightedFee += instrument.feeRatePct * w;
    maxMinInvestment = Math.max(maxMinInvestment, instrument.minInvestmentAmount || 0);
    (instrument.platforms || []).slice(0, 2).forEach((p) => platformSet.add(p));
    (instrument.requirements || instrument.rules || [])
      .slice(0, 2)
      .forEach((r) => ruleSet.add(r));
  });

  const effectiveTaxRatePct =
    weightedGross > 0 ? (weightedTaxDrag / weightedGross) * 100 : 0;

  const syntheticInstrument = {
    id: "custom-mix",
    name: `Portofolio Campuran (${normalized
      .map((n) => `${Math.round(n.weightPct)}% ${n.instrument.shortName}`)
      .join(" + ")})`,
    shortName: `Mix ${normalized.length} Instrumen`,
    category: "Portofolio Terdiversifikasi",
    badge: "Kombinasi Kustom 100%",
    exampleProducts: normalized.map(
      (n) => `${Math.round(n.weightPct)}% ${n.instrument.shortName}`
    ),
    grossReturnPct: Number(weightedGross.toFixed(2)),
    taxRatePct: Number(effectiveTaxRatePct.toFixed(2)),
    taxType: "on_return",
    taxLabel: `Rata-rata tertimbang pajak (~${weightedTaxDrag
      .toFixed(2)
      .replace(".", ",")}%/thn)`,
    feeRatePct: Number(weightedFee.toFixed(2)),
    feeLabel: `Rata-rata tertimbang biaya (~${weightedFee
      .toFixed(2)
      .replace(".", ",")}%/thn)`,
    riskLevel: "Terkustomisasi (Multi-Aset)",
    mainRisk: "Kombinasi risiko pasar & likuiditas antar kelas aset",
    liquidity: normalized.map((n) => n.instrument.liquidity.split("(")[0].trim()).join(" / "),
    minInvestment: `Mulai Rp ${maxMinInvestment.toLocaleString("id-ID")}`,
    minInvestmentAmount: maxMinInvestment,
    description:
      "Kombinasi 2 hingga 3 instrumen resmi Indonesia dengan bobot tertimbang 100% untuk menyeimbangkan potensi return, pajak, dan ketahanan drawdown.",
    platforms: Array.from(platformSet),
    requirements: Array.from(ruleSet),
    rules: Array.from(ruleSet),
  };

  return {
    isMix: true,
    items: normalized,
    effectiveInstrument: syntheticInstrument,
  };
}

export function getEvaluationSchedule(scheduleId) {
  return (
    EVALUATION_SCHEDULES.find((s) => s.id === scheduleId) ||
    EVALUATION_SCHEDULES[3]
  );
}

export function getGoalCategoryById(categoryId) {
  return (
    GOAL_CATEGORIES.find((c) => c.id === categoryId) || GOAL_CATEGORIES[0]
  );
}
