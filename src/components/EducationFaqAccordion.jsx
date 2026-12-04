"use client";

import { useState, useMemo } from "react";
import { HelpCircle, ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    id: "faq-rdpu-vs-deposito",
    category: "Jenis Investasi",
    question:
      "Apa perbedaan utama antara Reksa Dana Pasar Uang (RDPU) dan Deposito Berjangka?",
    answer:
      "RDPU dapat dimulai dari Rp 10.000, bebas pajak final (0% bukan objek pajak PPh), dan bisa dicairkan kapan saja dalam T+1 hingga T+2 hari bursa tanpa penalti. Sementara itu, Deposito umumnya membutuhkan minimal modal lebih besar (Rp 1 juta–Rp 10 juta), bunganya dipotong PPh Final 20% (untuk simpanan di atas Rp 7,5 juta), dan memiliki tenor jatuh tempo tertentu dengan penalti jika dicairkan lebih awal.",
  },
  {
    id: "faq-sbn-ritel",
    category: "Jenis Investasi",
    question:
      "Mana yang lebih tepat untuk pemula: SBN Ritel ORI/SR atau SBR/ST?",
    answer:
      "Jika Anda membutuhkan fleksibilitas untuk menjual kembali surat utang di pasar sekunder sebelum jatuh tempo, pilih seri yang dapat diperdagangkan (tradable) seperti ORI atau Sukuk Ritel (SR). Jika Anda berniat memegang hingga jatuh tempo dengan kupon mengambang (floating with floor) serta fasilitas pencairan awal maksimal 50% pada periode tertentu, SBR atau Sukuk Tabungan (ST) lebih cocok.",
  },
  {
    id: "faq-saham-vs-rdsaham",
    category: "Jenis Investasi",
    question:
      "Kapan sebaiknya memilih Reksa Dana Saham/Indeks dibanding membeli Saham langsung?",
    answer:
      "Reksa Dana Saham atau Reksa Dana Indeks lebih ideal bila Anda belum punya waktu menganalisis laporan keuangan perusahaan satu per satu, ingin modal awal terjangkau mulai Rp 10.000–Rp 100.000, serta menginginkan diversifikasi otomatis ke puluhan saham. Membeli saham satuan di BEI cocok jika Anda siap memantau fundamental emiten, mengatur alokasi per lot sendiri, dan memiliki horison jangka panjang di atas 5 tahun.",
  },
  {
    id: "faq-dana-darurat-dulu",
    category: "Manajemen Risiko",
    question:
      "Apakah wajib menyiapkan Dana Darurat sebelum berinvestasi di instrumen berisiko tinggi?",
    answer:
      "Ya, sangat dianjurkan. Dana darurat sebesar 3 hingga 6 kali pengeluaran bulanan (yang disimpan pada instrumen likuid berisiko sangat rendah seperti tabungan terpisah atau RDPU) melindungi Anda agar tidak terpaksa menjual saham atau reksa dana saham dalam keadaan rugi ketika terjadi kebutuhan mendadak.",
  },
  {
    id: "faq-stress-test",
    category: "Manajemen Risiko",
    question:
      "Mengapa kalkulator tracves menyediakan simulasi Stress Test sebelum memilih produk?",
    answer:
      "Pasar keuangan tidak selalu bergerak mulus sesuai rata-rata historis. Simulasi Stress Test membantu Anda mengukur dampak apabila imbal hasil turun dan inflasi melonjak bersamaan, sehingga Anda bisa menyiapkan buffer setoran bulanan lebih awal agar target waktu keuangan tetap aman.",
  },
  {
    id: "faq-turun-pasar",
    category: "Manajemen Risiko",
    question:
      "Apa yang harus dilakukan jika nilai portofolio investasi turun saat pasar melemah?",
    answer:
      "Jangan langsung panik menjual selama tujuan keuangan Anda masih jangka panjang dan fundamental instrumen tetap sehat. Tinjau kembali profil risiko Anda: jika penurunan membuat Anda sulit tidur, kurangi porsi aset berisiko secara bertahap saat rebalancing, namun jika horison masih panjang dan dana darurat aman, strategi setor rutin (DCA) justru membantu membeli unit di harga lebih murah.",
  },
  {
    id: "faq-hitung-inflasi",
    category: "Perencanaan Keuangan",
    question:
      "Bagaimana cara menentukan asumsi inflasi yang realistis untuk tujuan jangka panjang?",
    answer:
      "Sebagai acuan umum di Indonesia, inflasi indeks harga konsumen berkisar 3%–4% per tahun (nilai bawaan 4% di tracves). Namun, untuk tujuan spesifik seperti biaya pendidikan tinggi atau properti yang kenaikan harganya cenderung lebih cepat, Anda dapat menguji asumsi inflasi yang lebih konservatif sekitar 5%–7% per tahun pada Langkah 1.",
  },
  {
    id: "faq-jadwal-evaluasi",
    category: "Perencanaan Keuangan",
    question:
      "Seberapa sering sebaiknya melakukan evaluasi portofolio investasi?",
    answer:
      "Frekuensi evaluasi sebaiknya mengikuti ritme pemasukan dan horison waktu Anda. Jadwal mingguan hingga bulanan efektif untuk memeriksa kedisiplinan setor rutin (DCA), sedangkan jadwal kuartalan, semesteran, atau tahunan ideal untuk mengecek pencapaian target dan melakukan rebalancing agar tidak terjebak fluktuasi harga harian.",
  },
  {
    id: "faq-pajak-spt",
    category: "Perencanaan Keuangan",
    question:
      "Apakah keuntungan investasi reksa dana, SBN, atau saham perlu dilaporkan di SPT Tahunan?",
    answer:
      "Seluruh kepemilikan saldo aset investasi pada akhir tahun pajak (per 31 Desember) perlu dicantumkan pada daftar harta SPT Tahunan. Keuntungan reksa dana termasuk bukan objek pajak (0%), pajak kupon SBN bersifat final (10%), dan transaksi jual saham di BEI dikenakan PPh Final 0,1% sehingga cukup dilaporkan pada kolom penghasilan yang dikenakan PPh Final / bukan objek pajak sesuai aturan perpajakan yang berlaku.",
  },
];

const FAQ_CATEGORIES = [
  "Semua",
  "Jenis Investasi",
  "Manajemen Risiko",
  "Perencanaan Keuangan",
];

export default function EducationFaqAccordion() {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id);

  const visibleFaqs = useMemo(() => {
    if (selectedCategory === "Semua") return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const handleToggle = (id) => {
    setOpenFaqId((prev) => (prev === id ? "" : id));
  };

  return (
    <section
      aria-labelledby="faq-edukasi-heading"
      className="space-y-5 border-t border-stone-200 pt-8"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-yellow-50 px-3.5 py-1 text-base font-bold text-amber-800">
            <HelpCircle className="h-4 w-4 text-amber-700" />
            Bagian 3 · Tanya Jawab Populer (FAQ)
          </span>
          <h2
            id="faq-edukasi-heading"
            className="mt-2.5 text-2xl font-extrabold text-stone-800 sm:text-3xl"
          >
            Pertanyaan Umum Seputar Investasi &amp; Manajemen Risiko
          </h2>
          <p className="mt-1 text-base text-stone-600">
            Klik pertanyaan di bawah untuk membaca jawaban ringkas mengenai
            jenis instrumen, pengendalian risiko, dan strategi perencanaan
            keuangan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FAQ_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  const firstMatch =
                    category === "Semua"
                      ? FAQ_ITEMS[0]
                      : FAQ_ITEMS.find((item) => item.category === category);
                  if (firstMatch) setOpenFaqId(firstMatch.id);
                }}
                className={`rounded-xl border px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                  isActive
                    ? "border-amber-700 bg-amber-700 text-white"
                    : "border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-200/70"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {visibleFaqs.map((item) => {
          const isOpen = openFaqId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-btn-${item.id}`;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border transition ${
                isOpen
                  ? "border-amber-300 bg-yellow-50/70 shadow-xs"
                  : "border-stone-200 bg-stone-100 hover:border-stone-300"
              }`}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(item.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-0.5 text-base font-bold text-stone-700">
                      {item.category}
                    </span>
                    <div className="text-lg font-extrabold text-stone-800 leading-snug">
                      {item.question}
                    </div>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                      isOpen
                        ? "border-amber-700 bg-amber-700 text-white"
                        : "border-stone-300 bg-stone-50 text-stone-700"
                    }`}
                  >
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>
              </h3>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="border-t border-amber-200/80 px-5 pb-5 pt-4 sm:px-6 sm:pb-6"
                >
                  <p className="text-base leading-relaxed text-stone-700">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
