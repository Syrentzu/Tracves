"use client";

import { useState } from "react";
import {
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Lock,
  TrendingUp,
  ShieldCheck,
  CalendarCheck,
  Sparkles,
  Printer,
  Layers,
  ArrowRight,
  Eye,
} from "lucide-react";
import {
  generateYearlyProjection,
  formatIDR,
  formatPercent,
  formatDurationMonths,
  toSafeNumber,
} from "@/utils/investmentMath";
import { generateMasterPDF } from "@/utils/pdfGenerator";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";
import PdfPreviewModal from "@/components/PdfPreviewModal";

export default function StepFinalResult({
  liveSyncedState,
  finalizationStatus,
  isFinalized,
  onFinalizeStep5,
  onLockAllMenus,
  checkedChecklist,
  onToggleChecklist,
  onBackToRecommendation,
  onGoToStep,
  onSaveAndDownloadPDF,
  onResetAll,
  lastSavedText,
}) {
  const { showToast } = useInvestment();
  const {
    goalData,
    riskSummary,
    activeInstrument,
    returnBreakdown,
    realReturnPct,
    targetFV,
    plan,
    cashFlow,
    stressResult,
    evaluationSchedule,
    lockedMenusCount,
  } = liveSyncedState;

  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const yearlySeries = generateYearlyProjection({
    initialCapital: goalData.initialCapital,
    monthlyContribution: plan.monthlyContribution,
    annualNetReturnPct: returnBreakdown.netReturnPct,
    annualInflationPct: goalData.inflationRate,
    annualStepUpPct: goalData.annualStepUpPct,
    years: goalData.years,
  });

  const syncedStateWithChecklist = {
    ...liveSyncedState,
    checkedChecklist,
  };

  const handleDownloadPDFClick = async () => {
    if (isGeneratingPDF) return;
    const allowed = onSaveAndDownloadPDF();
    if (!allowed) return;

    setIsGeneratingPDF(true);
    setPdfProgress({
      percent: 0,
      currentPage: 0,
      totalPages: 7,
      stageLabel: "Memulai penyusunan Laporan Master 7 Halaman...",
    });
    try {
      await generateMasterPDF(syncedStateWithChecklist, {
        onProgress: (info) => setPdfProgress(info),
      });
      await new Promise((resolve) => setTimeout(resolve, 180));
      if (showToast) {
        showToast({
          id: Date.now(),
          title: "Laporan PDF Berhasil Diunduh!",
          message:
            "Laporan Master 7 Halaman tracves v1.1.0 telah berhasil dibuat dan disimpan ke perangkat Anda.",
          ctaLabel: "Selesai",
          nextStepPath: "",
        });
      }
    } catch (err) {
      console.error("Gagal membuat PDF:", err);
      if (showToast) {
        showToast({
          id: Date.now(),
          title: "Gagal Mengunduh PDF",
          message:
            "Terjadi kendala saat menyusun dokumen PDF. Silakan coba beberapa saat lagi.",
          ctaLabel: "Tutup",
          nextStepPath: "",
        });
      }
    } finally {
      setIsGeneratingPDF(false);
      setPdfProgress(null);
      setIsPreviewOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section + 5-Menu Lock Status Overview */}
      <div className="flex flex-col gap-4 border-b border-[#D5E5E5] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl sm:rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#0D7377]">
            <FileText className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Langkah 5 dari 5 — Laporan Master &amp; PDF 7 Halaman</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-1.5 text-[13px] sm:text-sm font-semibold text-[#475569]">
            Sinkronisasi:{" "}
            <strong className="text-[#0D7377] font-bold">
              {lockedMenusCount}/5 Menu Terkunci
            </strong>
          </span>
        </div>

        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold text-[#1E293B] sm:text-3xl break-words">
            Dashboard Master &amp; Ekspor Laporan PDF 7 Halaman
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Tinjau ringkasan rencana investasi Anda, lihat pratinjau 7 halaman, lalu unduh Laporan Master PDF resmi tracves v1.1.0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {lockedMenusCount < 5 && (
            <button
              type="button"
              onClick={onLockAllMenus}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#0D7377] bg-[#E6F4F4] px-4 py-2.5 text-[14px] sm:text-base font-bold text-[#0D7377] transition hover:bg-[#0D7377] hover:text-white cursor-pointer"
            >
              <Lock className="h-4 w-4 shrink-0" />
              <span>Kunci Semua 5 Menu Sekaligus</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#0D7377] bg-white px-4 py-2.5 text-[14px] sm:text-base font-bold text-[#0D7377] shadow-xs transition hover:bg-[#E6F4F4] cursor-pointer"
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span>Pratinjau Laporan (7 Hal)</span>
          </button>

          <button
            type="button"
            disabled={isGeneratingPDF}
            onClick={handleDownloadPDFClick}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0D7377] px-5 py-2.5 text-[14px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>
              {isGeneratingPDF ? "Menyusun Laporan PDF (Halaman 1-7)..." : "Unduh Laporan Master PDF (7 Hal)"}
            </span>
          </button>
        </div>
      </div>

      {/* 5-Menu Quick Jump Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {WIZARD_STEPS.map((step) => {
          const isUnlocked =
            (step.id === 1 && finalizationStatus.step1) ||
            (step.id === 2 && finalizationStatus.step2) ||
            (step.id === 3 && finalizationStatus.step3) ||
            (step.id === 4 && finalizationStatus.step4) ||
            (step.id === 5 && finalizationStatus.step5);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onGoToStep(step.id)}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                isUnlocked
                  ? "border-[#B8DFDF] bg-[#E6F4F4] hover:border-[#0D7377]"
                  : "border-[#FAD2C8] bg-[#FFF5F2] hover:border-[#E06D53]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#475569]">
                  Menu {step.id}
                </span>
                {isUnlocked ? (
                  <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-[#E06D53]" />
                )}
              </div>
              <div className="mt-2 text-sm font-extrabold text-[#1E293B] truncate">
                {step.shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bento Grid Master Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Target Dana FV */}
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Target Dana (FV / {goalData.years} thn)
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold tabular-nums text-[#0D7377] break-words">
            {formatIDR(targetFV)}
          </div>
          <div className="mt-2 text-xs text-[#475569]">
            Tujuan: <strong>{goalData.goalName}</strong>
          </div>
        </div>

        {/* KPI 2: Kebutuhan Setoran Bulanan */}
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Setoran Bulanan Awal
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold tabular-nums text-[#1E293B] break-words">
            {formatIDR(plan.monthlyContribution)} /bln
          </div>
          <div className="mt-2 text-xs text-[#475569]">
            Saving Ratio: <strong>{formatPercent(cashFlow.savingRatioPct, 1)}</strong>
          </div>
        </div>

        {/* KPI 3: Profil Risiko & Return */}
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Profil &amp; Return Bersih
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#0D7377] break-words">
            {riskSummary.profile.name}
          </div>
          <div className="mt-2 text-xs text-[#475569]">
            Net Return: <strong>{formatPercent(returnBreakdown.netReturnPct, 2)}/thn</strong>
          </div>
        </div>

        {/* KPI 4: Estimasi Saldo Akhir */}
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Estimasi Saldo Akhir
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold tabular-nums text-[#0D7377] break-words">
            {formatIDR(plan.projectedFinalBalance)}
          </div>
          <div className="mt-2 text-xs text-[#475569]">
            Nilai Riil Daya Beli: <strong>{formatIDR(plan.realFinalBalance)}</strong>
          </div>
        </div>
      </div>

      {/* Year-by-Year Growth Projection Table */}
      <div className="space-y-4 rounded-2xl border border-[#D5E5E5] bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D5E5E5] pb-4">
          <h3 className="text-xl font-extrabold text-[#1E293B]">
            Tabel Proyeksi Pertumbuhan Dana (Tahun ke-1 s.d. {goalData.years})
          </h3>
          <span className="rounded-full bg-[#E6F4F4] px-3.5 py-1 text-sm font-bold text-[#0D7377]">
            {yearlySeries.length - 1} Periode Tahunan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#D5E5E5] bg-[#F4F9F9] text-[#1E293B]">
              <tr>
                <th className="p-3 font-extrabold">Tahun</th>
                <th className="p-3 font-extrabold">Setoran Bln/Thn Ini</th>
                <th className="p-3 font-extrabold">Akumulasi Pokok</th>
                <th className="p-3 font-extrabold">Estimasi Hasil Bersih</th>
                <th className="p-3 font-extrabold">Saldo Akhir Nominal</th>
                <th className="p-3 font-extrabold">Nilai Riil (Daya Beli)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E5E5]">
              {yearlySeries.map((row) => (
                <tr key={row.year} className="hover:bg-[#F4F9F9]/60">
                  <td className="p-3 font-bold text-[#1E293B]">
                    {row.year === 0 ? "Mulai (Th 0)" : `Tahun ${row.year}`}
                  </td>
                  <td className="p-3 tabular-nums text-[#475569]">
                    {formatIDR(row.monthlyDepositThisYear)}/bln
                  </td>
                  <td className="p-3 tabular-nums text-[#475569]">
                    {formatIDR(row.totalPrincipal)}
                  </td>
                  <td className="p-3 tabular-nums text-[#14B8A6] font-semibold">
                    +{formatIDR(row.totalProfit)}
                  </td>
                  <td className="p-3 tabular-nums font-extrabold text-[#0D7377]">
                    {formatIDR(row.balance)}
                  </td>
                  <td className="p-3 tabular-nums font-semibold text-[#1E293B]">
                    {formatIDR(row.realBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evaluation Checklist */}
      <div className="space-y-4 rounded-2xl border border-[#D5E5E5] bg-[#F4F9F9] p-6">
        <div className="flex items-center justify-between border-b border-[#D5E5E5] pb-4">
          <h3 className="text-xl font-extrabold text-[#1E293B]">
            Checklist Evaluasi Berkala ({evaluationSchedule.label})
          </h3>
          <span className="rounded-full bg-[#E6F4F4] px-3.5 py-1 text-sm font-bold text-[#0D7377]">
            Disiplin Eksekusi
          </span>
        </div>

        <div className="space-y-3">
          {evaluationSchedule.checklist.map((task, idx) => {
            const key = `chk-${idx}`;
            const isChecked = Boolean(checkedChecklist[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleChecklist(key)}
                className={`min-h-[44px] flex w-full items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                  isChecked
                    ? "border-[#B8DFDF] bg-[#E6F4F4]"
                    : "border-[#D5E5E5] bg-white hover:bg-[#E6F4F4]/50"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 ${
                    isChecked
                      ? "border-[#0D7377] bg-[#0D7377] text-white"
                      : "border-slate-400 bg-white"
                  }`}
                >
                  {isChecked && <CheckCircle2 className="h-4 w-4" />}
                </span>
                <span
                  className={`text-[15px] sm:text-base leading-relaxed ${
                    isChecked
                      ? "font-bold text-[#0D7377] line-through"
                      : "font-medium text-[#1E293B]"
                  }`}
                >
                  {task}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Footer 3 Posisi */}
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-[#D5E5E5]">
        <button
          type="button"
          onClick={onBackToRecommendation}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer"
        >
          <ArrowRight className="h-4 w-4 shrink-0 rotate-180" />
          <span>Kembali ke Katalog Produk</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onFinalizeStep5}
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255] cursor-pointer"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Kunci &amp; Simpan Sesi Ini</span>
          </button>
          <span className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-2 text-[14px] sm:text-base font-bold text-[#0D7377]">
            {lastSavedText || "Siap Ekspor PDF"}
          </span>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#FAD2C8] bg-[#FFF5F2] px-5 py-3 text-[15px] sm:text-base font-semibold text-[#C24B31] transition hover:bg-[#FAD2C8] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>Reset Semua Data</span>
        </button>
      </div>

      {/* Modal Pratinjau Read-Only 7 Halaman PDF */}
      <PdfPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        liveSyncedState={syncedStateWithChecklist}
        isGeneratingPDF={isGeneratingPDF}
        pdfProgress={pdfProgress}
        onConfirmDownload={handleDownloadPDFClick}
      />
    </div>
  );
}
