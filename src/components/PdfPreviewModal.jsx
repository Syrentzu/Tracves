"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
  Maximize2,
} from "lucide-react";
import { buildMasterReportData } from "@/utils/pdfGenerator";
import { formatIDR } from "@/utils/investmentMath";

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

function SheetFrame({ pageNumber, totalPages = 10, children }) {
  return (
    <div className="flex flex-col justify-between h-full w-full bg-white px-[54px] py-[42px] text-[#1E293B] select-none">
      {/* Header A4 */}
      <div>
        <div className="pb-2.5 border-b border-[#D5E5E5]">
          <div className="text-[12px] font-bold text-[#0D7377] leading-tight">
            tracves v1.1.0 — Laporan Master Perencanaan Investasi Pintar
          </div>
          <div className="text-[10.5px] text-[#475569] mt-0.5">
            Resmi OJK &amp; Kemenkeu Ready | Non-Commercial Educational Report
          </div>
        </div>

        {/* Body */}
        <div className="pt-5">{children}</div>
      </div>

      {/* Footer A4 */}
      <div className="pt-2.5 border-t border-[#D5E5E5] flex items-start justify-between gap-4 text-[10px] text-[#475569]">
        <p className="max-w-[520px] leading-snug">
          Disclaimer: Simulasi ini bersifat edukatif dan bukan jaminan kepastian masa depan. Verifikasi legalitas melalui OJK 157 (ojk.go.id).
        </p>
        <span className="shrink-0 font-semibold tabular-nums">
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
    ? pdfProgress?.stageLabel || "Menyusun Laporan PDF (Halaman 1–10)..."
    : "Pratinjau 10 halaman A4 siap · Klik Unduh untuk membuat PDF";

  const {
    totalPages,
    generatedDateLabel,
    safeGoalData,
    safeRiskSummary,
    yearlySeries,
    kpis,
    cashFlowLines,
    riskLines,
    instLines,
    taxLines,
    scenarioLines,
    stressLines,
    guideLines,
  } = reportData;

  const isDenseTable = yearlySeries.length > 26;

  const pages = [
    // Halaman 1: Sampul & Ringkasan Eksekutif
    {
      num: 1,
      content: (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#F4F9F9] px-7 py-6 space-y-2">
            <div className="text-[28px] font-extrabold tracking-tight text-[#0D7377]">
              LAPORAN MASTER
            </div>
            <div className="text-[18px] font-semibold text-[#1E293B]">
              Perencanaan Tujuan: {safeGoalData.goalName}
            </div>
            <div className="text-[13px] text-[#475569] pt-1">
              Disusun otomatis oleh sistem tracves v1.1.0 pada {generatedDateLabel}
            </div>
          </div>

          <div className="space-y-3.5">
            <h3 className="text-[16px] font-bold text-[#1E293B]">
              Ringkasan KPI Utama Eksekutif
            </h3>
            <div className="grid grid-cols-2 gap-3.5">
              {kpis.map((kpi, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-[#F4F9F9] px-4 py-3 space-y-1"
                >
                  <div className="text-[11px] text-[#475569]">{kpi.label}</div>
                  <div className="text-[13px] font-bold text-[#0D7377] leading-snug break-words tabular-nums">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    // Halaman 2: Arus Kas
    {
      num: 2,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 2: Analisis Tujuan &amp; Kapasitas Arus Kas
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {cashFlowLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 3: Profil Risiko
    {
      num: 3,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 3: Audit Profil Risiko &amp; Psikologi Investor
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {riskLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 4: Alokasi Aset
    {
      num: 4,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 4: Strategi Alokasi Aset &amp; Diversifikasi
          </h3>
          <div className="space-y-2.5 pl-2">
            {safeRiskSummary.profile.allocation.map((alloc, i) => (
              <div key={i} className="text-[15px] font-bold text-[#0D7377]">
                {alloc.percentage}% — {alloc.label}
              </div>
            ))}
          </div>
          <div className="pt-3 space-y-2 pl-2">
            <div className="text-[14.5px] font-bold text-[#1E293B]">
              Aturan Rebalancing Portofolio:
            </div>
            <p className="text-[13.5px] text-[#475569] leading-relaxed">
              {safeRiskSummary.profile.rebalanceRule}
            </p>
          </div>
        </div>
      ),
    },
    // Halaman 5: Produk OJK
    {
      num: 5,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 5: Spesifikasi Produk &amp; Legalitas OJK
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {instLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 6: Pajak, Biaya & Return Riil
    {
      num: 6,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 6: Analisis Pajak, Biaya &amp; Return Riil
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {taxLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 7: Multi-Skenario
    {
      num: 7,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 7: Simulasi Multi-Skenario Ekonomi
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {scenarioLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 8: Uji Ketahanan
    {
      num: 8,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 8: Uji Ketahanan &amp; Mitigasi Risiko
          </h3>
          <ul className="space-y-3 text-[13.5px] text-[#1E293B] pl-2">
            {stressLines.map((line, i) => (
              <li key={i} className="leading-relaxed">
                • {line}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // Halaman 9: Tabel Proyeksi Tahunan
    {
      num: 9,
      content: (
        <div className="space-y-4">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 9: Proyeksi Pertumbuhan Tahunan
          </h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D5E5E5] text-[11px] font-bold text-[#0D7377]">
                <th className="py-1.5 pr-2">Thn</th>
                <th className="py-1.5 pr-2">Setoran/Bln</th>
                <th className="py-1.5 pr-2">Akumulasi Pokok</th>
                <th className="py-1.5 pr-2">Hasil Bersih</th>
                <th className="py-1.5">Saldo Nominal</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-[#E2ECEC] tabular-nums ${
                isDenseTable ? "text-[10px]" : "text-[11px]"
              }`}
            >
              {yearlySeries.map((row) => (
                <tr key={row.year}>
                  <td className={isDenseTable ? "py-0.5 pr-2" : "py-1.5 pr-2"}>
                    {row.year}
                  </td>
                  <td className={isDenseTable ? "py-0.5 pr-2" : "py-1.5 pr-2"}>
                    {formatIDR(row.monthlyDepositThisYear)}
                  </td>
                  <td className={isDenseTable ? "py-0.5 pr-2" : "py-1.5 pr-2"}>
                    {formatIDR(row.totalPrincipal)}
                  </td>
                  <td className={isDenseTable ? "py-0.5 pr-2" : "py-1.5 pr-2"}>
                    {formatIDR(row.totalProfit)}
                  </td>
                  <td
                    className={`font-semibold text-[#0D7377] ${
                      isDenseTable ? "py-0.5" : "py-1.5"
                    }`}
                  >
                    {formatIDR(row.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    // Halaman 10: Panduan Eksekusi & Disclaimer
    {
      num: 10,
      content: (
        <div className="space-y-5">
          <h3 className="text-[19px] font-bold text-[#1E293B]">
            Halaman 10: Panduan Eksekusi &amp; Disclaimer
          </h3>
          <div className="space-y-4 text-[13.5px] text-[#1E293B] pl-2">
            {guideLines.map((line, i) => (
              <p key={i} className="leading-relaxed">
                {line}
              </p>
            ))}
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
                  10 Halaman · A4 Portrait · Mode Baca Saja (Read-Only)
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
            {/* Zoom Controls */}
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

            {/* Page Jump Selector */}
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

          {/* Rendering & 10-Page PDF Generation Progress Indicator */}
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
              aria-label="Progres rendering laporan PDF 10 halaman"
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
                  <SheetFrame pageNumber={page.num} totalPages={totalPages}>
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
            Menampilkan seluruh 10 halaman siap cetak (format A4) · Halaman aktif:{" "}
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
                  ? "Menyusun Laporan PDF (Halaman 1-10)..."
                  : "Unduh PDF Sekarang"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
