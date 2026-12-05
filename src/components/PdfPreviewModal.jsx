"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
  Maximize2,
  Check,
} from "lucide-react";
import { buildMasterReportData } from "@/utils/pdfGenerator";
import { formatIDR, formatPercent } from "@/utils/investmentMath";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const MIN_ZOOM_PCT = 25;
const MAX_ZOOM_PCT = 180;
const ZOOM_STEP_PCT = 15;

function getInitialZoomForViewport() {
  if (typeof window === "undefined") return 90;
  const w = window.innerWidth;
  if (w < 440) return 42;
  if (w < 640) return 55;
  if (w < 900) return 75;
  return 90;
}

function getFitToScreenZoom(containerEl) {
  if (!containerEl || typeof window === "undefined") {
    return getInitialZoomForViewport();
  }
  const pad = window.innerWidth < 640 ? 32 : 48;
  const availW = Math.max(240, containerEl.clientWidth - pad);
  const availH = Math.max(240, containerEl.clientHeight - pad);
  const scaleByW = availW / A4_WIDTH_PX;
  const scaleByH = availH / A4_HEIGHT_PX;
  const fitPct = Math.floor(Math.min(scaleByW, scaleByH) * 100);
  return Math.max(MIN_ZOOM_PCT, Math.min(100, fitPct));
}

function SectionHeading({ num, title, subtitle }) {
  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#0D7377] text-[10px] font-bold text-white">
          {num}
        </span>
        <h3 className="text-[13.5px] font-bold text-[#1E293B] leading-tight">
          {title}
        </h3>
      </div>
      {subtitle && (
        <p className="pl-7 text-[10px] text-[#475569] leading-snug">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function SheetFrame({
  pageNumber,
  totalPages = 7,
  pageTitle,
  generatedDateLabel,
  goalName,
  children,
}) {
  return (
    <div className="flex flex-col justify-between h-full w-full bg-white px-[52px] py-[36px] text-[#1E293B] select-none">
      {/* Header A4 Seragam */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-start justify-between gap-4 pb-2.5 border-b border-[#D5E5E5] shrink-0">
          <div>
            <div className="text-[19px] font-extrabold tracking-tight leading-none">
              <span className="text-[#1E293B]">trac</span>
              <span className="text-[#0D7377]">ves</span>
              <span className="text-[#E06D53]">.</span>
            </div>
            <div className="text-[9.5px] text-[#475569] mt-1">
              Client-Side Planner · v1.1.0
            </div>
          </div>

          <div className="text-right min-w-0 max-w-[360px]">
            <div className="text-[11px] font-bold text-[#0D7377] leading-tight">
              {pageTitle}
            </div>
            <div className="text-[9.5px] text-[#475569] mt-0.5">
              Dicetak: {generatedDateLabel}
            </div>
            <div className="text-[9.5px] font-bold text-[#1E293B] truncate">
              Tujuan: {goalName}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="pt-4 flex-1 overflow-hidden">{children}</div>
      </div>

      {/* Footer A4 Seragam */}
      <div className="pt-2 border-t border-[#D5E5E5] flex items-center justify-between gap-4 text-[9.5px] text-[#475569] shrink-0">
        <p className="leading-snug">
          tracves — Simulasi edukatif perencanaan investasi pribadi (100% Client-Side)
        </p>
        <span className="shrink-0 font-bold text-[#0D7377] tabular-nums">
          Halaman {pageNumber} dari {totalPages}
        </span>
      </div>
    </div>
  );
}

export default function PdfPreviewModal({
  isOpen,
  onClose,
  liveSyncedState,
  isGeneratingPDF,
  pdfProgress = null,
  onConfirmDownload,
}) {
  const [zoomPct, setZoomPct] = useState(getInitialZoomForViewport);
  const [activePage, setActivePage] = useState(1);
  const scrollRef = useRef(null);

  const reportData = useMemo(
    () => buildMasterReportData(liveSyncedState),
    [liveSyncedState]
  );

  // Kunci scroll halaman utama saat modal terbuka & dukung tombol Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Sinkronisasi awal saat modal dibuka agar lebar mobile sesuai otomatis tanpa overflow
  useEffect(() => {
    if (!isOpen) return undefined;

    const rafId = window.requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el && window.innerWidth < 640) {
        const availW = Math.max(240, el.clientWidth - 32);
        const fitWidthPct = Math.floor((availW / A4_WIDTH_PX) * 100);
        setZoomPct(Math.max(MIN_ZOOM_PCT, Math.min(100, fitWidthPct)));
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  const handleZoomOut = useCallback(() => {
    setZoomPct((prev) => Math.max(MIN_ZOOM_PCT, prev - ZOOM_STEP_PCT));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomPct((prev) => Math.min(MAX_ZOOM_PCT, prev + ZOOM_STEP_PCT));
  }, []);

  const handleZoomFit = useCallback(() => {
    setZoomPct(getFitToScreenZoom(scrollRef.current));
  }, []);

  const handleZoomOneToOne = useCallback(() => {
    setZoomPct(100);
  }, []);

  const handleJumpToPage = useCallback((pageNum) => {
    setActivePage(pageNum);
    const target = scrollRef.current?.querySelector(
      `[data-preview-page="${pageNum}"]`
    );
    if (target) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, []);

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    const pageEls = container.querySelectorAll("[data-preview-page]");
    let closestPage = 1;
    let smallestDist = Infinity;

    pageEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const dist = Math.abs(rect.top - containerTop - 24);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestPage = Number(el.getAttribute("data-preview-page")) || 1;
      }
    });

    setActivePage(closestPage);
  }, []);

  if (!isOpen) return null;

  const scale = zoomPct / 100;
  const scaledW = Math.round(A4_WIDTH_PX * scale);
  const scaledH = Math.round(A4_HEIGHT_PX * scale);
  const progressPct = isGeneratingPDF
    ? Math.max(0, Math.min(100, pdfProgress?.percent ?? 5))
    : 100;
  const progressLabel = isGeneratingPDF
    ? pdfProgress?.stageLabel || "Menyusun Laporan PDF (Halaman 1–7)..."
    : "Pratinjau 7 halaman A4 siap · Klik Unduh untuk membuat PDF";

  const {
    totalPages,
    generatedDateLabel,
    safeGoalData,
    safeTargetFV,
    inflationDeltaAmount,
    inflationMultiplierPct,
    safeRiskSummary,
    questionnaireRows,
    safeActiveInstrument,
    portfolioItems,
    safeReturnBreakdown,
    safeRealReturnPct,
    safePlan,
    safeCashFlow,
    emergencyStatusText,
    stepUpComparisonRows,
    costOfDelay,
    safeStressConfig,
    safeStressResult,
    delayText,
    mitigationTips,
    safeEvalSchedule,
    checkedChecklist,
    yearlyRowsFrom1,
    strategySummaryText,
    ojkVerificationNote,
  } = reportData;

  const allocColors = ["#0D7377", "#14B8A6", "#1E293B", "#E06D53"];
  const allRules = Array.from(
    new Set([
      ...safeActiveInstrument.requirements,
      ...safeActiveInstrument.rules,
      "Simpan bukti transaksi serta laporan posisi portofolio tahunan untuk pelaporan daftar harta di SPT Tahunan Pajak.",
    ])
  ).slice(0, 6);

  const isSplitProjection = yearlyRowsFrom1.length > 22;
  const midProjIdx = Math.ceil(yearlyRowsFrom1.length / 2);

  const pages = [
    // Halaman 1 — Sampul, Kartu Hero Target & Ringkasan Eksekutif
    {
      num: 1,
      title: "Ringkasan Eksekutif & Target",
      content: (
        <div className="space-y-4">
          <div>
            <h2 className="text-[19px] font-extrabold tracking-tight text-[#1E293B]">
              LAPORAN RENCANA INVESTASI MASTER
            </h2>
            <p className="text-[10.5px] text-[#475569] mt-0.5">
              Ringkasan eksekutif terverifikasi untuk tujuan &ldquo;{safeGoalData.goalName}&rdquo; — disusun otomatis oleh tracves v1.1.0
            </p>
          </div>

          {/* 2 Kartu Hero */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-[#D5E5E5] bg-white px-4 py-3.5 space-y-1">
              <div className="text-[9.5px] font-bold tracking-wide text-[#475569]">
                KEBUTUHAN SETORAN RUTIN BULANAN
              </div>
              <div className="text-[21px] font-extrabold text-[#1E293B] tabular-nums">
                {formatIDR(safePlan.monthlyContribution)}
              </div>
              <div className="text-[10px] text-[#475569]">
                Durasi {safeGoalData.years} tahun · {safeActiveInstrument.shortName}
              </div>
            </div>

            <div className="rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-3.5 space-y-1">
              <div className="text-[9.5px] font-bold tracking-wide text-[#0D7377]">
                TARGET DANA MASA DEPAN (FV)
              </div>
              <div className="text-[21px] font-extrabold text-[#0D7377] tabular-nums">
                {formatIDR(safeTargetFV)}
              </div>
              <div className="text-[10px] font-bold text-[#1E293B]">
                Return Bersih: {formatPercent(safeReturnBreakdown.netReturnPct, 2)}/thn
              </div>
            </div>
          </div>

          {/* Bagian 1 */}
          <div className="space-y-2">
            <SectionHeading
              num="1"
              title="Ringkasan Tujuan Keuangan & Jadwal Evaluasi"
              subtitle="Parameter dasar tujuan dana, dampak inflasi tahunan, strategi Step-Up, dan jadwal evaluasi pilihan."
            />
            <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
              <thead>
                <tr className="bg-[#0D7377] text-white text-left">
                  <th className="py-1.5 px-2.5 font-bold w-[38%]">Parameter Perencanaan</th>
                  <th className="py-1.5 px-2.5 font-bold">Nilai Terkonfigurasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5E5E5]">
                {[
                  ["Nama Tujuan Keuangan", safeGoalData.goalName, "font-bold"],
                  [
                    "Kategori & Prioritas Tujuan",
                    `${safeGoalData.goalCategoryLabel} (${safeGoalData.goalPriorityLabel})`,
                  ],
                  ["Target Dana Awal (Present Value)", formatIDR(safeGoalData.targetAmount)],
                  [
                    "Target Dana Setelah Inflasi (FV)",
                    formatIDR(safeTargetFV),
                    "font-bold text-[#0D7377]",
                  ],
                  [
                    "Selisih Dampak Inflasi",
                    `+${formatIDR(inflationDeltaAmount)} (+${inflationMultiplierPct}% dari nilai hari ini)`,
                    "text-[#E06D53] font-semibold",
                  ],
                  ["Modal Awal Tersedia", formatIDR(safeGoalData.initialCapital)],
                  [
                    "Jangka Waktu Investasi",
                    `${safeGoalData.years} Tahun (${safeGoalData.years * 12} Bulan)`,
                  ],
                  [
                    "Asumsi Inflasi Tahunan",
                    `${formatPercent(safeGoalData.inflationRate, 1)} / tahun`,
                  ],
                  [
                    "Step-Up Setoran Tahunan",
                    safeGoalData.annualStepUpPct > 0
                      ? `+${safeGoalData.annualStepUpPct}% kenaikan otomatis setiap tahun`
                      : "0% (Setoran bulanan tetap sepanjang periode)",
                  ],
                  ["Jadwal Evaluasi Berkala", safeEvalSchedule.label, "font-bold"],
                ].map(([label, val, cls], idx) => (
                  <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                    <td className="py-1.5 px-2.5 font-bold text-[#475569]">{label}</td>
                    <td className={`py-1.5 px-2.5 text-[#1E293B] ${cls || ""}`}>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bagian 2 */}
          <div className="space-y-2.5">
            <SectionHeading num="2" title="Posisi Modal, Target Pertumbuhan & Arah Strategi" />
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#D5E5E5] bg-white px-3 py-2.5">
                <div className="text-[8.5px] font-bold text-[#475569]">TOTAL POKOK DISETOR</div>
                <div className="text-[13.5px] font-extrabold text-[#1E293B] tabular-nums mt-0.5">
                  {formatIDR(safePlan.totalPrincipal)}
                </div>
                <div className="text-[9px] text-[#475569]">Modal awal + total setoran</div>
              </div>
              <div className="rounded-lg border border-[#D5E5E5] bg-white px-3 py-2.5">
                <div className="text-[8.5px] font-bold text-[#475569]">ESTIMASI PROFIT BERSIH</div>
                <div className="text-[13.5px] font-extrabold text-[#14B8A6] tabular-nums mt-0.5">
                  +{formatIDR(safePlan.estimatedNetProfit)}
                </div>
                <div className="text-[9px] text-[#475569]">Efek compounding neto</div>
              </div>
              <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3 py-2.5">
                <div className="text-[8.5px] font-bold text-[#475569]">PROYEKSI SALDO AKHIR</div>
                <div className="text-[13.5px] font-extrabold text-[#0D7377] tabular-nums mt-0.5">
                  {formatIDR(safePlan.projectedFinalBalance)}
                </div>
                <div className="text-[9px] text-[#475569]">
                  Riil: {formatIDR(safePlan.realFinalBalance)}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
              <div className="text-[11px] font-bold text-[#0D7377]">
                Ringkasan Arah Strategi
              </div>
              <p className="text-[10px] text-[#1E293B] leading-relaxed">
                {strategySummaryText}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    // Halaman 2 — Analisis Kapasitas Arus Kas & Disiplin Setoran (DCA)
    {
      num: 2,
      title: "Arus Kas & Disiplin Setoran",
      content: (
        <div className="space-y-4">
          <SectionHeading
            num="3"
            title="Analisis Arus Kas & Rasio Kemampuan Nabung (Saving Ratio)"
            subtitle="Evaluasi kemampuan arus kas bulanan serta kecukupan dana darurat sebelum eksekusi investasi rutin."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2.5 font-bold w-[44%]">Komponen Arus Kas Bulanan</th>
                <th className="py-1.5 px-2.5 font-bold text-right w-[28%]">Nominal / Rasio</th>
                <th className="py-1.5 px-2.5 font-bold">Keterangan Kesehatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {[
                ["Penghasilan Bersih Bulanan", formatIDR(safeCashFlow.monthlyIncome), "Pemasukan bersih rutin", "text-[#0D7377] font-bold"],
                ["Pengeluaran Rutin Bulanan", formatIDR(safeCashFlow.monthlyExpense), "Biaya hidup & kewajiban", "text-[#475569]"],
                ["Sisa Surplus Arus Kas Bulanan", formatIDR(safeCashFlow.monthlySurplus), "Penghasilan - Pengeluaran", "text-[#14B8A6] font-bold"],
                [
                  "Kebutuhan Setoran Investasi (Awal)",
                  formatIDR(safePlan.monthlyContribution),
                  safePlan.monthlyContribution <= safeCashFlow.monthlySurplus
                    ? "Terjangkau oleh surplus"
                    : "Melebihi surplus bulanan",
                  "text-[#0D7377] font-bold",
                ],
                [
                  "Porsi Setoran terhadap Penghasilan",
                  formatPercent(safeCashFlow.savingRatioPct, 1),
                  safeCashFlow.savingRatioPct <= 30
                    ? "Zona ideal (<=30%)"
                    : safeCashFlow.savingRatioPct <= 40
                    ? "Zona moderat (30-40%)"
                    : "Beban tinggi (>40%)",
                  safeCashFlow.savingRatioPct > 40 ? "text-[#E06D53] font-bold" : "text-[#0D7377] font-bold",
                ],
                [
                  "Status Keamanan Dana Darurat",
                  formatIDR(safeCashFlow.currentEmergencyFund),
                  emergencyStatusText,
                  "text-[#0D7377] font-bold",
                ],
              ].map(([k, v, desc, cls], idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-2 px-2.5 font-bold text-[#1E293B]">{k}</td>
                  <td className={`py-2 px-2.5 text-right tabular-nums ${cls}`}>{v}</td>
                  <td className="py-2 px-2.5 text-[#475569]">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            className={`rounded-lg border px-3.5 py-2.5 space-y-1 ${
              safeCashFlow.status === "danger"
                ? "border-[#FAD2C8] bg-[#FFF5F2]"
                : "border-[#B8DFDF] bg-[#E6F4F4]"
            }`}
          >
            <div
              className={`text-[11px] font-bold ${
                safeCashFlow.status === "danger" ? "text-[#E06D53]" : "text-[#0D7377]"
              }`}
            >
              Status Arus Kas: {safeCashFlow.statusLabel}
            </div>
            <p className="text-[10px] text-[#1E293B] leading-relaxed">
              {safeCashFlow.status === "danger"
                ? "Setoran bulanan saat ini memberi tekanan tinggi pada arus kas. Pertimbangkan memperpanjang durasi, menambah modal awal, atau mengaktifkan Step-Up DCA."
                : "Arus kas berada dalam kondisi sehat untuk menjalankan jadwal setoran rutin secara konsisten tanpa mengganggu kebutuhan operasional harian."}
            </p>
          </div>

          <SectionHeading
            num="4"
            title="Simulasi Step-Up DCA & Biaya Penundaan (Cost of Delay)"
            subtitle="Perbandingan setoran tetap vs kenaikan bertahap tahunan (0%, 5%, 10%, 15%) serta dampak menunda mulai."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2 font-bold">Opsi Step-Up / Thn</th>
                <th className="py-1.5 px-2 font-bold text-right">Setoran Thn 1</th>
                <th className="py-1.5 px-2 font-bold text-right">Setoran Thn {safeGoalData.years}</th>
                <th className="py-1.5 px-2 font-bold text-right">Total Pokok</th>
                <th className="py-1.5 px-2 font-bold text-right">Proyeksi Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5] tabular-nums">
              {stepUpComparisonRows.map((row, idx) => (
                <tr
                  key={row.stepUpPct}
                  className={
                    row.isActive
                      ? "bg-[#E6F4F4] font-bold"
                      : idx % 2 === 1
                      ? "bg-[#F4F9F9]"
                      : "bg-white"
                  }
                >
                  <td className="py-2 px-2 text-[#1E293B]">
                    {row.isActive ? `${row.label} (Aktif)` : row.label}
                  </td>
                  <td className="py-2 px-2 text-right">{formatIDR(row.monthlyStart)}/bln</td>
                  <td className="py-2 px-2 text-right">{formatIDR(row.monthlyEnd)}/bln</td>
                  <td className="py-2 px-2 text-right">{formatIDR(row.totalPrincipal)}</td>
                  <td className="py-2 px-2 text-right font-bold text-[#0D7377]">
                    {formatIDR(row.projectedFinal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rounded-lg border border-[#FAD2C8] bg-[#FFF5F2] px-3.5 py-3 space-y-1.5">
            <div className="text-[11px] font-bold text-[#E06D53]">
              Kotak Edukasi: Biaya Penundaan (Cost of Delay)
            </div>
            {costOfDelay.isShortHorizon ? (
              <div className="text-[10px] text-[#1E293B] space-y-1 leading-relaxed">
                <p>
                  Dengan jangka waktu pendek ({safeGoalData.years} tahun), setiap penundaan beberapa bulan langsung memangkas jumlah bulan setor secara signifikan.
                </p>
                <p>
                  • Estimasi jika mulai tertunda: setoran bulanan harus naik sekitar +{formatIDR(costOfDelay.extraMonthlyDelay1)}/bulan (menjadi ~{formatIDR(costOfDelay.delay1Monthly)}/bln) untuk mengejar target yang sama.
                </p>
              </div>
            ) : (
              <div className="text-[10px] text-[#1E293B] space-y-1 leading-relaxed">
                <p>
                  Menunda memulai investasi meski hanya 1–2 tahun membuat beban setoran bulanan meningkat tajam untuk mengejar target FV {formatIDR(safeTargetFV)}:
                </p>
                <p>
                  • Ditunda 1 Tahun (sisa {safeGoalData.years - 1} thn): kebutuhan setoran naik menjadi {formatIDR(costOfDelay.delay1Monthly)}/bln (+{formatIDR(costOfDelay.extraMonthlyDelay1)}/bln). Jika setoran tidak ditambah, potensi saldo berkurang {formatIDR(costOfDelay.costOfDelay1Shortfall)}.
                </p>
                <p>
                  • Ditunda 2 Tahun (sisa {safeGoalData.years - 2} thn): kebutuhan setoran melonjak menjadi {formatIDR(costOfDelay.delay2Monthly)}/bln (+{formatIDR(costOfDelay.extraMonthlyDelay2)}/bln lebih berat tiap bulan).
                </p>
              </div>
            )}
          </div>
        </div>
      ),
    },
    // Halaman 3 — Audit Profil Risiko & Psikologi Investor
    {
      num: 3,
      title: "Audit Profil Risiko & Psikologi",
      content: (
        <div className="space-y-3">
          <SectionHeading num="5" title="Hasil Profil Risiko & Rekomendasi Alokasi Aset Ideal" />

          <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[15px] font-extrabold text-[#0D7377]">
                {safeRiskSummary.profile.name}
              </div>
              <span className="rounded bg-[#0D7377] px-2.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                Skor {safeRiskSummary.totalScore}/{safeRiskSummary.maxScore}
              </span>
            </div>
            <div className="text-[10.5px] font-bold text-[#1E293B]">
              {safeRiskSummary.profile.tagline}
            </div>
            <p className="text-[9.5px] text-[#475569] leading-snug">
              {safeRiskSummary.profile.description}
            </p>
          </div>

          <div className="rounded-lg border border-[#D5E5E5] bg-white px-3.5 py-2.5 space-y-2">
            <div className="text-[10.5px] font-bold text-[#1E293B]">
              Rekomendasi Alokasi Aset Ideal
            </div>
            <div className="space-y-1.5">
              {safeRiskSummary.profile.allocation.map((alloc, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center gap-2 text-[9.5px]">
                  <span className="col-span-5 font-bold text-[#1E293B] truncate">
                    {alloc.label}
                  </span>
                  <div className="col-span-6 h-2.5 rounded bg-[#F4F9F9] overflow-hidden">
                    <div
                      className="h-full rounded"
                      style={{
                        width: `${alloc.percentage}%`,
                        backgroundColor: allocColors[idx % allocColors.length],
                      }}
                    />
                  </div>
                  <span className="col-span-1 text-right font-bold text-[#0D7377] tabular-nums">
                    {alloc.percentage}%
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[9px] text-[#475569] pt-0.5">
              Aturan Rebalancing: {safeRiskSummary.profile.rebalanceRule}
            </p>
          </div>

          <SectionHeading num="6" title="Rincian 3 Dimensi Risiko & Jawaban Kuesioner" />

          <div className="grid grid-cols-3 gap-2.5">
            {[
              safeRiskSummary.dimensions.capacity,
              safeRiskSummary.dimensions.tolerance,
              safeRiskSummary.dimensions.need,
            ].map((dim, idx) => (
              <div
                key={idx}
                className="rounded-md border border-[#D5E5E5] bg-[#F4F9F9] px-2.5 py-1.5 space-y-1"
              >
                <div className="text-[9px] font-bold text-[#1E293B]">{dim.label}</div>
                <div className="text-[11px] font-extrabold text-[#0D7377] tabular-nums">
                  {dim.score}/{dim.maxScore} ({dim.pct}%)
                </div>
                <div className="h-1.5 w-full rounded bg-white overflow-hidden">
                  <div
                    className="h-full bg-[#14B8A6]"
                    style={{ width: `${dim.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <table className="w-full border-collapse text-[9px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1 px-1.5 text-center w-[6%]">No</th>
                <th className="py-1 px-2 w-[40%]">Aspek &amp; Pertanyaan</th>
                <th className="py-1 px-2 w-[45%]">Jawaban Pilihan Anda</th>
                <th className="py-1 px-2 text-right w-[9%]">Skor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {questionnaireRows.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-1 px-1.5 text-center font-bold text-[#0D7377]">
                    {item.number}
                  </td>
                  <td className="py-1 px-2 text-[#1E293B] leading-tight">
                    <span className="font-semibold">{item.category}:</span> {item.question}
                  </td>
                  <td className="py-1 px-2 text-[#475569] leading-tight">
                    {item.selectedLabel}
                  </td>
                  <td className="py-1 px-2 text-right font-bold text-[#0D7377] tabular-nums">
                    {item.score !== null ? `${item.score}/4` : "-/4"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    // Halaman 4 — Simulasi Multi-Skenario & Uji Ketahanan (Stress Test)
    {
      num: 4,
      title: "Simulasi Multi-Skenario & Stress Test",
      content: (
        <div className="space-y-4">
          <SectionHeading
            num="7"
            title="Perbandingan Skenario Normal (Acuan) vs Skenario Stress Test"
            subtitle="Perbandingan langsung kondisi acuan dasar terhadap skenario tekanan pasar, kenaikan inflasi, dan jeda setoran."
          />

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-[#B8DFDF] bg-white overflow-hidden">
              <div className="bg-[#0D7377] px-3.5 py-2 text-[10.5px] font-bold text-white">
                SKENARIO NORMAL (ACUAN)
              </div>
              <div className="p-3 divide-y divide-[#D5E5E5] text-[10px]">
                {[
                  ["Return Bersih", `${formatPercent(safeReturnBreakdown.netReturnPct, 2)} /thn`],
                  ["Inflasi Tahunan", `${formatPercent(safeGoalData.inflationRate, 1)} /thn`],
                  ["Target Dana (FV)", formatIDR(safeTargetFV)],
                  ["Setoran Rutin/Bln", `${formatIDR(safePlan.monthlyContribution)} /bln`],
                  ["Proyeksi Saldo Akhir", formatIDR(safePlan.projectedFinalBalance), true],
                ].map(([k, v, isHi], idx) => (
                  <div key={idx} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569]">{k}</span>
                    <span
                      className={`font-bold tabular-nums ${
                        isHi ? "text-[#0D7377]" : "text-[#1E293B]"
                      }`}
                    >
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#FAD2C8] bg-[#FFF5F2] overflow-hidden">
              <div className="bg-[#E06D53] px-3.5 py-2 text-[10.5px] font-bold text-white">
                SKENARIO STRESS TEST (PESIMIS)
              </div>
              <div className="p-3 divide-y divide-[#FAD2C8] text-[10px]">
                {[
                  ["Return Bersih Stres", `${formatPercent(safeStressResult.stressedNetReturnPct, 2)} /thn`],
                  ["Inflasi Tahunan Stres", `${formatPercent(safeStressResult.stressedInflationPct, 1)} /thn`],
                  ["Target Terinflasi Stres", formatIDR(safeStressResult.stressedTargetFV)],
                  ["Setoran Teruji", `${formatIDR(safePlan.monthlyContribution)} /bln`],
                  [
                    "Saldo Akhir / Defisit",
                    `${formatIDR(safeStressResult.balanceAtTargetYear)} (-${formatIDR(
                      safeStressResult.shortfallAtTargetYear
                    )})`,
                    true,
                  ],
                ].map(([k, v, isHi], idx) => (
                  <div key={idx} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#475569]">{k}</span>
                    <span
                      className={`font-bold tabular-nums text-right ${
                        isHi ? "text-[#E06D53]" : "text-[#1E293B]"
                      }`}
                    >
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2 flex items-center justify-between text-[10px]">
            <span className="font-bold text-[#14B8A6]">
              Referensi Skenario Optimis (+2% Return):
            </span>
            <span className="font-bold text-[#1E293B] tabular-nums">
              Return {formatPercent(safeStressResult.optimisticNetReturnPct, 2)}/thn → Estimasi Saldo{" "}
              {formatIDR(safeStressResult.optimisticFinalBalance)}
            </span>
          </div>

          <SectionHeading
            num="8"
            title="Analisis Dampak Tekanan Pasar, Market Crash & Rekomendasi Buffer"
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2.5 font-bold w-[32%]">Faktor Uji Tekanan</th>
                <th className="py-1.5 px-2.5 font-bold w-[32%]">Parameter Simulasi</th>
                <th className="py-1.5 px-2.5 font-bold">Dampak terhadap Rencana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {[
                [
                  "Kenaikan Inflasi Tahunan",
                  `+${safeStressConfig.inflationDeltaPct}% (menjadi ${formatPercent(
                    safeStressResult.stressedInflationPct,
                    1
                  )}/thn)`,
                  `Target dana naik +${formatIDR(
                    Math.max(0, safeStressResult.stressedTargetFV - safeTargetFV)
                  )}`,
                ],
                [
                  "Penurunan Return Investasi",
                  `${safeStressConfig.returnDeltaPct}% (menjadi ${formatPercent(
                    safeStressResult.stressedNetReturnPct,
                    2
                  )}/thn)`,
                  `Defisit pada tahun target: ${formatIDR(safeStressResult.shortfallAtTargetYear)}`,
                ],
                [
                  "Simulasi Market Crash & Jeda Setoran",
                  `Crash ${safeStressConfig.marketCrashPct}% (${safeStressConfig.crashTimingLabel}), Jeda ${safeStressConfig.pauseMonths} bln`,
                  safeStressResult.shockImpactAmount > 0
                    ? `Dampak isolasi shock: -${formatIDR(safeStressResult.shockImpactAmount)}`
                    : "Tidak ada shock mendadak (0%)",
                ],
                [
                  "Waktu Pencapaian Target",
                  `Horizon awal ${safeGoalData.years} tahun`,
                  delayText,
                ],
              ].map(([f, p, d], idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-2 px-2.5 font-bold text-[#1E293B]">{f}</td>
                  <td className="py-2 px-2.5 text-[#475569]">{p}</td>
                  <td className="py-2 px-2.5 font-bold text-[#E06D53]">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
            <div className="text-[11px] font-bold text-[#0D7377]">
              Rekomendasi Buffer Keamanan: +{formatIDR(safeStressResult.extraMonthlyNeeded)} / bulan
            </div>
            <p className="text-[10px] text-[#1E293B] leading-relaxed">
              Dengan menambahkan cadangan setoran bulanan sebesar{" "}
              {formatIDR(safeStressResult.extraMonthlyNeeded)} (total{" "}
              {formatIDR(safeStressResult.requiredMonthlyOnTime)}/bulan), rencana tetap mampu mengejar target terinflasi meskipun menghadapi skenario pesimis.
            </p>
          </div>

          <div className="rounded-lg border border-[#D5E5E5] bg-white px-3.5 py-2.5 space-y-1.5">
            <div className="text-[10.5px] font-bold text-[#1E293B]">
              3 Langkah Mitigasi Praktis Menghadapi Gejolak Pasar
            </div>
            <ol className="space-y-1 text-[9.8px] text-[#475569] leading-snug">
              {mitigationTips.map((tip, idx) => (
                <li key={idx}>
                  {idx + 1}. {tip}
                </li>
              ))}
            </ol>
          </div>
        </div>
      ),
    },
    // Halaman 5 — Spesifikasi Produk Investasi Terpilih & Analisis Pajak
    {
      num: 5,
      title: "Spesifikasi Produk & Analisis Pajak",
      content: (
        <div className="space-y-4">
          <SectionHeading
            num="9"
            title="Spesifikasi Produk Investasi Utama / Portofolio Pilihan"
            subtitle="Rincian karakter instrumen, minimal modal, dan jangka waktu pencairan dana sesuai pilihan Anda."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2.5 font-bold w-[34%]">Atribut Produk</th>
                <th className="py-1.5 px-2.5 font-bold">Spesifikasi Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {[
                ["Nama Produk / Portofolio", safeActiveInstrument.name, "font-bold text-[#0D7377]"],
                [
                  "Kategori & Tingkat Risiko",
                  `${safeActiveInstrument.category} — Tingkat Risiko: ${safeActiveInstrument.riskLevel}`,
                ],
                [
                  "Contoh Produk Nyata di Indonesia",
                  safeActiveInstrument.exampleProducts.join(", "),
                ],
                ["Minimal Modal Investasi", safeActiveInstrument.minInvestment],
                ["Masa Pencairan (Settlement)", safeActiveInstrument.liquidity],
                ["Risiko Utama Instrumen", safeActiveInstrument.mainRisk],
                ...(portfolioItems.length > 1
                  ? [
                      [
                        "Komposisi Bobot Portofolio",
                        portfolioItems
                          .map((item) => `${item.weightPct}% ${item.shortName}`)
                          .join(" + "),
                      ],
                    ]
                  : []),
              ].map(([k, v, cls], idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-2 px-2.5 font-bold text-[#475569]">{k}</td>
                  <td className={`py-2 px-2.5 text-[#1E293B] ${cls || ""}`}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <SectionHeading
            num="10"
            title="Rincian Perhitungan Return Kotor, Pajak & Return Riil"
            subtitle="Alur pengurangan imbal hasil kotor oleh tarif pajak resmi Indonesia, estimasi biaya, dan inflasi."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2.5 font-bold w-[40%]">Tahap Perhitungan Imbal Hasil</th>
                <th className="py-1.5 px-2.5 font-bold text-right w-[18%]">Nilai / Tahun</th>
                <th className="py-1.5 px-2.5 font-bold">Dasar Ketentuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {[
                [
                  "1. Estimasi Return Kotor Tahunan",
                  `+${formatPercent(safeReturnBreakdown.grossReturnPct, 2)}`,
                  "Acuan historis wajar kelas aset",
                  "bg-white",
                  "text-[#1E293B]",
                ],
                [
                  "2. Potongan Tarif Pajak Resmi",
                  `-${formatPercent(safeReturnBreakdown.taxDragPct, 2)}`,
                  safeActiveInstrument.taxLabel,
                  "bg-[#F4F9F9]",
                  "text-[#E06D53] font-bold",
                ],
                [
                  "3. Estimasi Biaya Transaksi / Manajemen",
                  `-${formatPercent(safeReturnBreakdown.feeRatePct, 2)}`,
                  safeActiveInstrument.feeLabel,
                  "bg-white",
                  "text-[#475569]",
                ],
                [
                  "4. Estimasi Return Bersih Tahunan (Net)",
                  formatPercent(safeReturnBreakdown.netReturnPct, 2),
                  "Digunakan pada seluruh kalkulasi proyeksi",
                  "bg-[#E6F4F4] font-bold",
                  "text-[#0D7377] font-bold",
                ],
                [
                  "5. Asumsi Inflasi Tahunan",
                  `-${formatPercent(safeGoalData.inflationRate, 2)}`,
                  "Penurunan daya beli tahunan",
                  "bg-white",
                  "text-[#E06D53] font-bold",
                ],
                [
                  "6. Return Riil Setelah Inflasi",
                  formatPercent(safeRealReturnPct, 2),
                  safeRealReturnPct >= 0
                    ? "Pertumbuhan daya beli bersih positif"
                    : "Return bersih di bawah laju inflasi",
                  safeRealReturnPct >= 0 ? "bg-[#E6F4F4] font-bold" : "bg-[#FFF5F2] font-bold",
                  safeRealReturnPct >= 0 ? "text-[#14B8A6] font-bold" : "text-[#E06D53] font-bold",
                ],
              ].map(([step, val, note, rowBg, valCls], idx) => (
                <tr key={idx} className={rowBg}>
                  <td className="py-2 px-2.5 text-[#1E293B]">{step}</td>
                  <td className={`py-2 px-2.5 text-right tabular-nums ${valCls}`}>{val}</td>
                  <td className="py-2 px-2.5 text-[#475569]">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
            <div className="text-[11px] font-bold text-[#0D7377]">
              Catatan Efisiensi Pajak &amp; Return Riil
            </div>
            <p className="text-[10px] text-[#1E293B] leading-relaxed">
              Reksa dana bukan merupakan objek pajak penghasilan (PPh 0%), sedangkan SBN Ritel dikenakan PPh Final 10%, Deposito PPh Final 20% (&gt;Rp7,5 juta), dan penjualan saham BEI dikenakan PPh Final 0,1% bruto. Selalu fokus pada Return Riil (setelah pajak, biaya, dan inflasi).
            </p>
          </div>
        </div>
      ),
    },
    // Halaman 6 — Legalitas Platform Resmi OJK/Kemenkeu & Syarat Ketentuan
    {
      num: 6,
      title: "Legalitas Platform OJK & Ketentuan",
      content: (
        <div className="space-y-4">
          <SectionHeading
            num="11"
            title="Daftar Aplikasi / Platform Resmi Terdaftar OJK / Kemenkeu / LPS"
            subtitle="Gunakan hanya platform berizin resmi sesuai kelas aset yang dipilih agar aset tersimpan aman di KSEI/Kustodian."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2.5 font-bold w-[26%]">Nama Aplikasi / Platform</th>
                <th className="py-1.5 px-2.5 font-bold w-[38%]">Entitas Badan Hukum (PT)</th>
                <th className="py-1.5 px-2.5 font-bold">Status Izin &amp; Pengawasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {safeActiveInstrument.parsedPlatforms.map((p, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-2 px-2.5 font-bold text-[#0D7377]">{p.appName}</td>
                  <td className="py-2 px-2.5 text-[#1E293B]">{p.entityName}</td>
                  <td className="py-2 px-2.5 text-[#475569]">{p.licenseStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
            <div className="text-[11px] font-bold text-[#0D7377]">
              Verifikasi Resmi Legalitas: Kontak OJK 157
            </div>
            <p className="text-[10px] text-[#1E293B] leading-relaxed">
              {ojkVerificationNote}
            </p>
            <p className="text-[10px] font-bold text-[#0D7377]">
              Saluran Resmi: Telepon 157 | WhatsApp 081-157-157-157 | ojk.go.id | waspadainvestasi.ojk.go.id
            </p>
          </div>

          <SectionHeading
            num="12"
            title="Syarat, Ketentuan & Catatan Operasional Instrumen"
            subtitle="Ketentuan pembukaan RDN/SID, dokumen KYC, cut-off time transaksi, serta risiko fluktuasi pasar."
          />

          <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
            <thead>
              <tr className="bg-[#0D7377] text-white text-left">
                <th className="py-1.5 px-2 text-center font-bold w-[7%]">No</th>
                <th className="py-1.5 px-2.5 font-bold">Ketentuan Operasional &amp; Manajemen Risiko</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {allRules.map((ruleText, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                  <td className="py-2 px-2 text-center font-bold text-[#0D7377]">{idx + 1}</td>
                  <td className="py-2 px-2.5 text-[#1E293B] leading-snug">{ruleText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    // Halaman 7 — Tabel Proyeksi Pertumbuhan Tahunan, Checklist Evaluasi & Kredit
    {
      num: 7,
      title: "Proyeksi Tahunan & Checklist Evaluasi",
      content: (
        <div className="space-y-3.5">
          <SectionHeading
            num="13"
            title={`Tabel Proyeksi Pertumbuhan Dana (Tahun ke-1 s.d. Tahun ${safeGoalData.years})`}
            subtitle="Akumulasi modal pokok, pertumbuhan profit bersih tahunan, serta proyeksi saldo akhir nominal hingga target tercapai."
          />

          {!isSplitProjection ? (
            <table className="w-full border-collapse text-[10px] border border-[#D5E5E5]">
              <thead>
                <tr className="bg-[#0D7377] text-white text-left">
                  <th className="py-1.5 px-2.5 font-bold">Tahun</th>
                  <th className="py-1.5 px-2.5 font-bold text-right">Total Pokok Disetor</th>
                  <th className="py-1.5 px-2.5 font-bold text-right">Akumulasi Profit Bersih</th>
                  <th className="py-1.5 px-2.5 font-bold text-right">Proyeksi Saldo Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5E5E5] tabular-nums">
                {yearlyRowsFrom1.map((row, idx) => (
                  <tr key={row.year} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                    <td className="py-1.5 px-2.5 font-bold text-[#1E293B]">
                      Tahun {row.year}
                    </td>
                    <td className="py-1.5 px-2.5 text-right text-[#475569]">
                      {formatIDR(row.totalPrincipal)}
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-bold text-[#14B8A6]">
                      +{formatIDR(row.totalProfit)}
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-bold text-[#0D7377]">
                      {formatIDR(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {[yearlyRowsFrom1.slice(0, midProjIdx), yearlyRowsFrom1.slice(midProjIdx)].map(
                (chunk, cIdx) => (
                  <table
                    key={cIdx}
                    className="w-full border-collapse text-[8.5px] border border-[#D5E5E5] self-start"
                  >
                    <thead>
                      <tr className="bg-[#0D7377] text-white text-left">
                        <th className="py-1 px-1.5 text-center font-bold">Thn</th>
                        <th className="py-1 px-1.5 text-right font-bold">Pokok</th>
                        <th className="py-1 px-1.5 text-right font-bold">Profit</th>
                        <th className="py-1 px-1.5 text-right font-bold">Saldo Akhir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D5E5E5] tabular-nums">
                      {chunk.map((row, idx) => (
                        <tr key={row.year} className={idx % 2 === 1 ? "bg-[#F4F9F9]" : "bg-white"}>
                          <td className="py-1 px-1.5 text-center font-bold text-[#1E293B]">
                            {row.year}
                          </td>
                          <td className="py-1 px-1.5 text-right text-[#475569]">
                            {formatIDR(row.totalPrincipal)}
                          </td>
                          <td className="py-1 px-1.5 text-right font-bold text-[#14B8A6]">
                            {formatIDR(row.totalProfit)}
                          </td>
                          <td className="py-1 px-1.5 text-right font-bold text-[#0D7377]">
                            {formatIDR(row.balance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              )}
            </div>
          )}

          <SectionHeading
            num="14"
            title={`Checklist Evaluasi Berkala (${safeEvalSchedule.label})`}
          />

          <div className="rounded-lg border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2.5 space-y-2">
            {(safeEvalSchedule.checklist || []).slice(0, 4).map((task, idx) => {
              const isChecked = Boolean(checkedChecklist[`chk-${idx}`]);
              return (
                <div key={idx} className="flex items-start gap-2.5 text-[10px]">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      isChecked
                        ? "border-[#0D7377] bg-[#0D7377] text-white"
                        : "border-[#B8DFDF] bg-white"
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span
                    className={
                      isChecked
                        ? "font-bold text-[#0D7377]"
                        : "text-[#1E293B]"
                    }
                  >
                    {task}
                  </span>
                </div>
              );
            })}
          </div>

          <SectionHeading num="15" title="Disclaimer & Kredit Aplikasi" />

          <div className="rounded-lg border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-2.5 space-y-1">
            <div className="text-[10.5px] font-bold text-[#0D7377]">
              tracves v1.1.0 (whunder.space) — Perencana Investasi Client-Side Non-Komersial
            </div>
            <p className="text-[9.5px] text-[#475569] leading-relaxed">
              Dokumen ini dihasilkan 100% di browser perangkat Anda untuk tujuan simulasi dan edukasi perencanaan keuangan pribadi. Angka imbal hasil, pajak, dan inflasi bersifat estimasi acuan dan bukan jaminan kinerja masa depan ataupun nasihat investasi berlisensi. Pastikan legalitas produk melalui Kontak OJK 157 (ojk.go.id).
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="flex flex-col w-full h-full sm:h-[92vh] sm:max-w-5xl bg-white sm:rounded-2xl border border-[#D5E5E5] shadow-2xl overflow-hidden">
        {/* Toolbar Header */}
        <div className="flex flex-col gap-2.5 border-b border-[#D5E5E5] bg-white px-4 py-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#0D7377]">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2
                  id="pdf-preview-title"
                  className="text-base sm:text-lg font-extrabold text-[#1E293B] truncate"
                >
                  Pratinjau Laporan Master PDF
                </h2>
                <p className="text-xs text-[#475569] truncate">
                  7 Halaman · A4 Portrait · Mode Baca Saja (Read-Only)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau PDF"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#D5E5E5] bg-white text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Controls Bar: Zoom + Page Jump */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-1">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomPct <= MIN_ZOOM_PCT}
                aria-label="Perkecil tampilan PDF"
                title="Perkecil (Zoom Out)"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg bg-white border border-[#D5E5E5] text-[#1E293B] transition hover:bg-[#E6F4F4] hover:text-[#0D7377] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <span
                aria-live="polite"
                className="px-2.5 text-xs sm:text-sm font-bold text-[#1E293B] tabular-nums min-w-[54px] text-center"
              >
                {zoomPct}%
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomPct >= MAX_ZOOM_PCT}
                aria-label="Perbesar tampilan PDF"
                title="Perbesar (Zoom In)"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg bg-white border border-[#D5E5E5] text-[#1E293B] transition hover:bg-[#E6F4F4] hover:text-[#0D7377] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleZoomFit}
                aria-label="Pas layar memuat satu halaman penuh"
                title="Pas Layar (Muat 1 Halaman Penuh)"
                className="min-h-[38px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#0D7377] hover:bg-white transition cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Pas Layar</span>
              </button>

              <button
                type="button"
                onClick={handleZoomOneToOne}
                aria-label="Tampilan ukuran asli 1:1 (100%)"
                title="Ukuran Asli 1:1 (100%)"
                className={`min-h-[38px] inline-flex items-center justify-center rounded-lg px-2.5 text-xs font-bold tabular-nums transition cursor-pointer whitespace-nowrap ${
                  zoomPct === 100
                    ? "bg-[#0D7377] text-white shadow-xs"
                    : "text-[#475569] hover:bg-white hover:text-[#0D7377]"
                }`}
              >
                1:1
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="pdf-page-jump"
                className="text-xs font-semibold text-[#475569] whitespace-nowrap"
              >
                Halaman:
              </label>
              <select
                id="pdf-page-jump"
                value={activePage}
                onChange={(e) => handleJumpToPage(Number(e.target.value))}
                className="min-h-[40px] rounded-xl border border-[#D5E5E5] bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-[#1E293B] focus:border-[#0D7377] focus:outline-none cursor-pointer"
              >
                {pages.map((p) => (
                  <option key={p.num} value={p.num}>
                    {p.num} dari {totalPages}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rendering & 7-Page PDF Generation Progress Indicator */}
          <div className="pt-1 space-y-1.5" data-testid="pdf-progress-container">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#475569] truncate">
                {progressLabel}
              </span>
              <span
                aria-live="polite"
                className="shrink-0 font-bold text-[#0D7377] tabular-nums"
              >
                {progressPct}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres rendering laporan PDF 7 halaman"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              className="h-2 w-full overflow-hidden rounded-full bg-[#E6F4F4] border border-[#D5E5E5]"
            >
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  isGeneratingPDF ? "bg-[#0D7377]" : "bg-[#14B8A6]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Read-Only Document Container */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          data-testid="pdf-preview-scroll-container"
          className="flex-1 overflow-auto bg-[#DCE8E8]"
        >
          <div className="w-max min-w-full flex flex-col items-center gap-5 p-4 sm:p-6">
            {pages.map((page) => (
              <div
                key={page.num}
                data-preview-page={page.num}
                aria-label={`Pratinjau Halaman ${page.num} dari ${totalPages}`}
                style={{
                  width: `${scaledW}px`,
                  height: `${scaledH}px`,
                }}
                className="relative shrink-0 rounded-sm bg-white shadow-[0_6px_24px_-6px_rgba(15,23,42,0.22)] ring-1 ring-[#B8DFDF] overflow-hidden"
              >
                <div
                  style={{
                    width: `${A4_WIDTH_PX}px`,
                    height: `${A4_HEIGHT_PX}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                  }}
                >
                  <SheetFrame
                    pageNumber={page.num}
                    totalPages={totalPages}
                    pageTitle={page.title}
                    generatedDateLabel={generatedDateLabel}
                    goalName={safeGoalData.goalName}
                  >
                    {page.content}
                  </SheetFrame>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-[#D5E5E5] bg-white px-4 py-3 shrink-0">
          <span className="text-xs font-medium text-[#475569]">
            Menampilkan seluruh 7 halaman siap cetak (format A4) · Halaman aktif:{" "}
            <strong className="text-[#0D7377] tabular-nums">
              {activePage}/{totalPages}
            </strong>
          </span>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#D5E5E5] bg-white px-4 py-2 text-sm font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              disabled={isGeneratingPDF}
              onClick={onConfirmDownload}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#095255] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>
                {isGeneratingPDF
                  ? "Menyusun Laporan PDF (Halaman 1-7)..."
                  : "Unduh PDF Sekarang"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
