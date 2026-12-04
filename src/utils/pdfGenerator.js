"use client";

import { jsPDF } from "jspdf";
import {
  formatIDR,
  formatIDRCompact,
  formatPercent,
  formatDurationMonths,
  generateYearlyProjection,
  toSafeNumber,
} from "@/utils/investmentMath";

const SLATE_DARK = [30, 41, 59]; // #1E293B
const SLATE_BODY = [51, 65, 85]; // #334155
const SLATE_MUTED = [100, 116, 139]; // #64748B
const SLATE_BORDER = [226, 232, 240]; // #E2E8F0
const SLATE_BG = [248, 250, 252]; // #F8FAFC
const RUBY_CRIMSON = [190, 18, 60]; // #BE123C
const RUBY_SOFT_BG = [255, 241, 242]; // #FFF1F2
const RUBY_BORDER = [254, 205, 211]; // #FECDD3
const AMBER_TEXT = [146, 64, 14]; // #92400E
const AMBER_BG = [255, 251, 235]; // #FFFBEB
const AMBER_BORDER = [253, 230, 138]; // #FDE68A

function slugifyFileName(text) {
  return (
    String(text || "rencana-investasi")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "rencana-investasi"
  );
}

/**
 * Menghasilkan dan mengunduh dokumen PDF Laporan Rencana Investasi 3 Halaman penuh
 * 100% di sisi browser (client-side) dengan kop wordmark "tracves".
 */
export function generateInvestmentPlanPDF({
  goalData,
  riskSummary,
  activeInstrument,
  returnBreakdown,
  realReturnPct,
  targetFV,
  plan,
  normalSeries,
  stressConfig,
  stressResult,
  evaluationSchedule,
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2; // 178mm
  const generatedDate = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const safeYears = Math.round(toSafeNumber(goalData?.years, 5, 1, 40));
  const safeInitial = toSafeNumber(goalData?.initialCapital, 0, 0);
  const safeTargetPV = toSafeNumber(goalData?.targetAmount, 0, 0);
  const safeInflation = toSafeNumber(goalData?.inflationRate, 4, 0, 30);

  const yearlyRows =
    Array.isArray(normalSeries) && normalSeries.length > 1
      ? normalSeries.filter((row) => row.year >= 1)
      : generateYearlyProjection({
          initialCapital: safeInitial,
          monthlyContribution: plan.monthlyContribution,
          annualNetReturnPct: returnBreakdown.netReturnPct,
          years: safeYears,
        }).filter((row) => row.year >= 1);

  const drawPageHeader = (pageTitle, pageLabel) => {
    const topY = 14;
    doc.setFillColor(...SLATE_BG);
    doc.setDrawColor(...SLATE_BORDER);
    doc.roundedRect(marginX, topY, contentWidth, 23, 3, 3, "FD");

    const logoX = marginX + 6;
    const logoY = topY + 11.5;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(...SLATE_DARK);
    doc.text("trac", logoX, logoY);
    const tracWidth = doc.getTextWidth("trac");

    doc.setTextColor(...RUBY_CRIMSON);
    doc.text("ves", logoX + tracWidth, logoY);
    const vesWidth = doc.getTextWidth("ves");

    // Titik aksen Ruby (#BE123C)
    doc.setFillColor(...RUBY_CRIMSON);
    doc.circle(logoX + tracWidth + vesWidth + 1.8, logoY - 1, 1.0, "F");

    // Garis aksen dua warna di bawah wordmark
    doc.setFillColor(...SLATE_DARK);
    doc.rect(logoX, logoY + 2.5, 9, 1.0, "F");
    doc.setFillColor(...RUBY_CRIMSON);
    doc.rect(logoX + 10.5, logoY + 2.5, 11, 1.0, "F");

    // Identitas Dokumen di Sisi Kanan Kop
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...SLATE_DARK);
    doc.text(pageTitle, pageWidth - marginX - 6, topY + 8.5, {
      align: "right",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      `${pageLabel} · Dicetak: ${generatedDate}`,
      pageWidth - marginX - 6,
      topY + 14.5,
      { align: "right" }
    );
    doc.text(
      `Tujuan: ${goalData?.goalName || "Tujuan Investasi"}`,
      pageWidth - marginX - 6,
      topY + 19.5,
      { align: "right" }
    );

    return topY + 30; // initial cursorY below header
  };

  const drawSectionHeading = (cursorY, title) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...SLATE_DARK);
    doc.text(title, marginX, cursorY);

    const lineY = cursorY + 2.5;
    doc.setDrawColor(...RUBY_CRIMSON);
    doc.setLineWidth(0.8);
    doc.line(marginX, lineY, marginX + 24, lineY);

    doc.setDrawColor(...SLATE_BORDER);
    doc.setLineWidth(0.3);
    doc.line(marginX + 24, lineY, pageWidth - marginX, lineY);

    return lineY + 6.5;
  };

  const drawKeyValueRow = (cursorY, label, value, valueColor = SLATE_DARK) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...SLATE_BODY);
    doc.text(String(label), marginX + 3, cursorY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...valueColor);
    doc.text(String(value), pageWidth - marginX - 3, cursorY, {
      align: "right",
    });

    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.25);
    doc.line(marginX + 3, cursorY + 2.3, pageWidth - marginX - 3, cursorY + 2.3);

    return cursorY + 7.2;
  };

  // =========================================================================
  // HALAMAN 1 — RINGKASAN EKSEKUTIF, TUJUAN & PROFIL RISIKO
  // =========================================================================
  let y = drawPageHeader(
    "Laporan Perencana Investasi Pintar",
    "Ringkasan Eksekutif"
  );

  // Banner Eksekutif Setoran Bulanan & Target FV
  doc.setFillColor(...RUBY_SOFT_BG);
  doc.setDrawColor(...RUBY_BORDER);
  doc.roundedRect(marginX, y, contentWidth, 29, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...RUBY_CRIMSON);
  doc.text("KEBUTUHAN SETORAN RUTIN BULANAN", marginX + 6, y + 7.5);

  doc.setFontSize(20);
  doc.setTextColor(...SLATE_DARK);
  doc.text(formatIDR(plan.monthlyContribution), marginX + 6, y + 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_BODY);
  const subHero = plan.isCoveredByInitial
    ? "Modal awal sudah mencukupi untuk mencapai target dana."
    : `Selama ${plan.months} bulan (${safeYears} tahun) di ${activeInstrument.shortName}`;
  doc.text(subHero, marginX + 6, y + 24);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_MUTED);
  doc.text("TARGET DANA MASA DEPAN (FV)", pageWidth - marginX - 6, y + 7.5, {
    align: "right",
  });
  doc.setFontSize(15);
  doc.setTextColor(...RUBY_CRIMSON);
  doc.text(formatIDR(targetFV), pageWidth - marginX - 6, y + 16.5, {
    align: "right",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_MUTED);
  doc.text(
    `Return Bersih: ${formatPercent(returnBreakdown.netReturnPct, 2)}/thn`,
    pageWidth - marginX - 6,
    y + 24,
    { align: "right" }
  );

  y += 38;

  // Bagian 1: Identitas & Parameter Tujuan Investasi
  y = drawSectionHeading(y, "1. Identitas Rencana & Parameter Tujuan Investasi");
  y = drawKeyValueRow(y, "Nama Tujuan Investasi", goalData?.goalName || "-");
  y = drawKeyValueRow(
    y,
    "Target Dana Saat Ini (Present Value)",
    formatIDR(safeTargetPV)
  );
  y = drawKeyValueRow(
    y,
    "Modal Awal yang Tersedia",
    formatIDR(safeInitial)
  );
  y = drawKeyValueRow(
    y,
    "Jangka Waktu Investasi",
    `${safeYears} Tahun (${plan.months} Bulan)`
  );
  y = drawKeyValueRow(
    y,
    "Asumsi Inflasi Tahunan",
    formatPercent(safeInflation, 1)
  );
  y = drawKeyValueRow(
    y,
    "Target Dana Setelah Inflasi (Future Value)",
    formatIDR(targetFV),
    RUBY_CRIMSON
  );
  y = drawKeyValueRow(
    y,
    "Kenaikan Nilai Akibat Inflasi",
    `+${formatIDR(Math.max(0, targetFV - safeTargetPV))}`
  );
  y = drawKeyValueRow(
    y,
    "Jadwal Evaluasi Berkala",
    `${evaluationSchedule.label} (${evaluationSchedule.intervalLabel})`
  );

  y += 6;

  // Bagian 2: Profil Risiko & Alokasi Aset yang Disarankan
  y = drawSectionHeading(y, "2. Hasil Kuesioner & Profil Risiko Investor");
  y = drawKeyValueRow(
    y,
    "Kategori Profil Risiko",
    riskSummary.profile.name,
    RUBY_CRIMSON
  );
  y = drawKeyValueRow(
    y,
    "Total Skor Kuesioner Risiko",
    `${riskSummary.totalScore} dari ${riskSummary.maxScore} poin`
  );

  y += 2;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Karakteristik Profil:", marginX + 3, y);
  y += 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_BODY);
  const descLines = doc.splitTextToSize(
    riskSummary.profile.description,
    contentWidth - 6
  );
  doc.text(descLines, marginX + 3, y);
  y += descLines.length * 5.2 + 5;

  // Kotak Alokasi Aset Ideal
  doc.setFillColor(...SLATE_BG);
  doc.setDrawColor(...SLATE_BORDER);
  const allocBoxHeight = 14 + riskSummary.profile.allocation.length * 7;
  doc.roundedRect(marginX, y, contentWidth, allocBoxHeight, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Saran Persentase Alokasi Aset Ideal:", marginX + 5, y + 7);

  let allocY = y + 14;
  riskSummary.profile.allocation.forEach((alloc) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...SLATE_BODY);
    doc.text(`• ${alloc.label}`, marginX + 6, allocY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...RUBY_CRIMSON);
    doc.text(`${alloc.percentage}%`, pageWidth - marginX - 6, allocY, {
      align: "right",
    });
    allocY += 6.8;
  });

  // =========================================================================
  // HALAMAN 2 — ANALISIS INSTRUMEN, PERHITUNGAN RETURN & PROYEKSI TAHUNAN
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Analisis Instrumen & Proyeksi Tahunan",
    "Detail Perhitungan"
  );

  // Bagian 3: Detail Instrumen, Pajak, Return & Akumulasi
  y = drawSectionHeading(y, "3. Analisis Instrumen Investasi Terpilih");
  y = drawKeyValueRow(y, "Instrumen Dipilih", activeInstrument.name);
  y = drawKeyValueRow(
    y,
    "Kategori / Tingkat Risiko",
    `${activeInstrument.category} · ${activeInstrument.riskLevel}`
  );
  y = drawKeyValueRow(
    y,
    "Estimasi Return Kotor Tahunan",
    formatPercent(returnBreakdown.grossReturnPct, 2)
  );
  y = drawKeyValueRow(
    y,
    "Tarif Pajak",
    `${activeInstrument.taxLabel} (-${formatPercent(
      returnBreakdown.taxDragPct,
      2
    )})`
  );
  y = drawKeyValueRow(
    y,
    "Estimasi Biaya Transaksi / Manajemen",
    `${activeInstrument.feeLabel} (-${formatPercent(
      returnBreakdown.feeRatePct,
      2
    )})`
  );
  y = drawKeyValueRow(
    y,
    "Return Bersih Tahunan (Net)",
    formatPercent(returnBreakdown.netReturnPct, 2),
    RUBY_CRIMSON
  );
  y = drawKeyValueRow(
    y,
    "Return Riil Tahunan (Net - Inflasi)",
    `${realReturnPct >= 0 ? "+" : ""}${formatPercent(realReturnPct, 2)}`
  );
  y = drawKeyValueRow(y, "Total Pokok Disetor", formatIDR(plan.totalPrincipal));
  y = drawKeyValueRow(
    y,
    "Estimasi Keuntungan Bersih",
    formatIDR(plan.estimatedNetProfit),
    RUBY_CRIMSON
  );
  y = drawKeyValueRow(
    y,
    "Proyeksi Saldo Akhir",
    formatIDR(plan.projectedFinalBalance),
    SLATE_DARK
  );

  y += 6;

  // Bagian 4: Tabel Proyeksi Pertumbuhan Dana per Tahun (Tahun 1 s.d. Tahun Target)
  y = drawSectionHeading(
    y,
    `4. Tabel Proyeksi Pertumbuhan Dana per Tahun (Tahun 1 – ${safeYears})`
  );

  if (yearlyRows.length <= 18) {
    // Tabel tunggal lebar penuh dengan font 10pt agar sangat lega & terbaca jelas
    doc.setFillColor(...SLATE_DARK);
    doc.rect(marginX, y, contentWidth, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("Tahun", marginX + 4, y + 5.5);
    doc.text("Total Pokok Disetor", marginX + 68, y + 5.5, { align: "right" });
    doc.text("Akumulasi Profit", marginX + 120, y + 5.5, { align: "right" });
    doc.text("Proyeksi Saldo Akhir", pageWidth - marginX - 4, y + 5.5, {
      align: "right",
    });
    y += 8;

    yearlyRows.forEach((row, idx) => {
      const rowH = 6.6;
      if (idx % 2 === 0) {
        doc.setFillColor(...SLATE_BG);
        doc.rect(marginX, y, contentWidth, rowH, "F");
      }
      doc.setDrawColor(...SLATE_BORDER);
      doc.setLineWidth(0.2);
      doc.line(marginX, y + rowH, pageWidth - marginX, y + rowH);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.8);
      doc.setTextColor(...SLATE_DARK);
      doc.text(`Tahun ${row.year}`, marginX + 4, y + 4.6);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...SLATE_BODY);
      doc.text(formatIDR(row.totalPrincipal), marginX + 68, y + 4.6, {
        align: "right",
      });
      doc.setTextColor(...RUBY_CRIMSON);
      doc.text(formatIDR(row.totalProfit), marginX + 120, y + 4.6, {
        align: "right",
      });
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...SLATE_DARK);
      doc.text(formatIDR(row.balance), pageWidth - marginX - 4, y + 4.6, {
        align: "right",
      });

      y += rowH;
    });
  } else {
    // Untuk jangka waktu 19-40 tahun: 2 tabel berdampingan agar seluruh tahun termuat rapi di Halaman 2
    const halfCount = Math.ceil(yearlyRows.length / 2);
    const leftRows = yearlyRows.slice(0, halfCount);
    const rightRows = yearlyRows.slice(halfCount);
    const colGap = 6;
    const subWidth = (contentWidth - colGap) / 2;

    const drawCompactSubTable = (rows, startX, startY) => {
      let cy = startY;
      doc.setFillColor(...SLATE_DARK);
      doc.rect(startX, cy, subWidth, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(255, 255, 255);
      doc.text("Thn", startX + 3, cy + 4.8);
      doc.text("Pokok", startX + 44, cy + 4.8, { align: "right" });
      doc.text("Saldo Proyeksi", startX + subWidth - 3, cy + 4.8, {
        align: "right",
      });
      cy += 7;

      rows.forEach((row, idx) => {
        const rowH = 5.4;
        if (idx % 2 === 0) {
          doc.setFillColor(...SLATE_BG);
          doc.rect(startX, cy, subWidth, rowH, "F");
        }
        doc.setDrawColor(...SLATE_BORDER);
        doc.setLineWidth(0.15);
        doc.line(startX, cy + rowH, startX + subWidth, cy + rowH);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(...SLATE_DARK);
        doc.text(`${row.year}`, startX + 3, cy + 3.8);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(...SLATE_BODY);
        doc.text(formatIDRCompact(row.totalPrincipal), startX + 44, cy + 3.8, {
          align: "right",
        });

        doc.setFont("helvetica", "bold");
        doc.setTextColor(...RUBY_CRIMSON);
        doc.text(
          formatIDRCompact(row.balance),
          startX + subWidth - 3,
          cy + 3.8,
          { align: "right" }
        );

        cy += rowH;
      });
    };

    drawCompactSubTable(leftRows, marginX, y);
    drawCompactSubTable(rightRows, marginX + subWidth + colGap, y);
  }

  // =========================================================================
  // HALAMAN 3 — SIMULASI STRESS TEST, PLATFORM RESMI, ATURAN & CHECKLIST
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Stress Test, Aturan & Evaluasi",
    "Mitigasi Risiko & Panduan"
  );

  // Bagian 5: Simulasi Skenario Pesimis (Stress Test)
  y = drawSectionHeading(y, "5. Simulasi Skenario Pesimis (Stress Test)");

  doc.setFillColor(...AMBER_BG);
  doc.setDrawColor(...AMBER_BORDER);
  doc.roundedRect(marginX, y, contentWidth, 54, 3, 3, "FD");

  let stY = y + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...AMBER_TEXT);
  doc.text(
    `Parameter Uji: Return Turun ${formatPercent(
      stressConfig.returnDeltaPct,
      1
    )} (Jadi ${formatPercent(
      stressResult.stressedNetReturnPct,
      2
    )}) & Inflasi Naik +${formatPercent(
      stressConfig.inflationDeltaPct,
      1
    )} (Jadi ${formatPercent(stressResult.stressedInflationPct, 1)})`,
    marginX + 5,
    stY
  );
  stY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_BODY);
  doc.text("Target Dana Masa Depan Stres:", marginX + 5, stY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...SLATE_DARK);
  doc.text(formatIDR(stressResult.stressedTargetFV), pageWidth - marginX - 5, stY, {
    align: "right",
  });
  stY += 7;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...SLATE_BODY);
  doc.text("Waktu Pencapaian (Setoran Tetap):", marginX + 5, stY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...SLATE_DARK);
  const timeText = stressResult.isUnreachableWithinCap
    ? "> 100 tahun (target sulit tercapai tanpa top-up)"
    : formatDurationMonths(stressResult.reachedMonths);
  doc.text(timeText, pageWidth - marginX - 5, stY, { align: "right" });
  stY += 7;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...SLATE_BODY);
  doc.text("Selisih Keterlambatan:", marginX + 5, stY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...RUBY_CRIMSON);
  const delayText = stressResult.isUnreachableWithinCap
    ? "Perlu penyesuaian setoran rutin"
    : stressResult.delayMonths > 0
    ? `Terlambat ${formatDurationMonths(stressResult.delayMonths)} dari rencana`
    : stressResult.delayMonths === 0
    ? "Tetap tepat waktu"
    : `Lebih cepat ${formatDurationMonths(Math.abs(stressResult.delayMonths))}`;
  doc.text(delayText, pageWidth - marginX - 5, stY, { align: "right" });
  stY += 9;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...RUBY_CRIMSON);
  const solutionText =
    stressResult.extraMonthlyNeeded > 0
      ? `Saran Solusi: Tambah setoran +${formatIDR(
          stressResult.extraMonthlyNeeded
        )}/bulan (menjadi ${formatIDR(
          stressResult.requiredMonthlyOnTime
        )}/bulan) agar tetap tepat waktu.`
      : "Saran Solusi: Posisi modal awal dan setoran Anda saat ini sudah aman menghadapi skenario stres.";
  const solLines = doc.splitTextToSize(solutionText, contentWidth - 10);
  doc.text(solLines, marginX + 5, stY);

  y += 62;

  // Bagian 6: Daftar Platform Resmi & Aturan Penting Instrumen
  y = drawSectionHeading(
    y,
    `6. Platform Resmi & Aturan Penting (${activeInstrument.shortName})`
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Platform Resmi yang Dapat Digunakan:", marginX + 3, y);
  y += 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_BODY);
  const platformLines = doc.splitTextToSize(
    activeInstrument.platforms.join("  ·  "),
    contentWidth - 6
  );
  doc.text(platformLines, marginX + 3, y);
  y += platformLines.length * 5.2 + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Aturan & Catatan Penting Investasi:", marginX + 3, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_BODY);
  activeInstrument.rules.forEach((rule) => {
    const lines = doc.splitTextToSize(`•  ${rule}`, contentWidth - 8);
    doc.text(lines, marginX + 4, y);
    y += lines.length * 5 + 2.5;
  });

  y += 5;

  // Bagian 7: Jadwal & Checklist Evaluasi Berkala
  y = drawSectionHeading(
    y,
    `7. Jadwal & Checklist Evaluasi: ${evaluationSchedule.label}`
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_MUTED);
  doc.text(
    `Frekuensi Evaluasi: ${evaluationSchedule.intervalLabel} — ${evaluationSchedule.description}`,
    marginX + 3,
    y
  );
  y += 7;

  evaluationSchedule.checklist.forEach((item) => {
    const lines = doc.splitTextToSize(`[   ]  ${item}`, contentWidth - 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...SLATE_DARK);
    doc.text(lines, marginX + 4, y);
    y += lines.length * 5.2 + 2.5;
  });

  // =========================================================================
  // FOOTER DI SELURUH 3 HALAMAN
  // =========================================================================
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...SLATE_BORDER);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 14, pageWidth - marginX, pageHeight - 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      "tracves v0.2.1 — Simulasi edukatif perencanaan investasi pribadi (100% Client-Side).",
      marginX,
      pageHeight - 8.5
    );
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...SLATE_DARK);
    doc.text(
      `Halaman ${p} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8.5,
      { align: "right" }
    );
  }

  const fileName = `tracves-rencana-${slugifyFileName(goalData?.goalName)}.pdf`;
  doc.save(fileName);
  return fileName;
}
