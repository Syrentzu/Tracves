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
 * Menghasilkan dan mengunduh dokumen PDF Laporan Rencana Investasi komprehensif (5 Langkah)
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
  const maxContentY = pageHeight - 22;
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

    doc.setFillColor(...RUBY_CRIMSON);
    doc.circle(logoX + tracWidth + vesWidth + 1.8, logoY - 1, 1.0, "F");

    doc.setFillColor(...SLATE_DARK);
    doc.rect(logoX, logoY + 2.5, 9, 1.0, "F");
    doc.setFillColor(...RUBY_CRIMSON);
    doc.rect(logoX + 10.5, logoY + 2.5, 11, 1.0, "F");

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

    return topY + 30;
  };

  const ensureSpace = (cursorY, neededHeight, pageTitle, pageLabel) => {
    if (cursorY + neededHeight > maxContentY) {
      doc.addPage();
      return drawPageHeader(pageTitle, pageLabel);
    }
    return cursorY;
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
    doc.setFontSize(10.5);
    doc.setTextColor(...SLATE_BODY);
    doc.text(String(label), marginX + 3, cursorY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...valueColor);
    const maxValWidth = 96;
    const valLines = doc.splitTextToSize(String(value), maxValWidth);
    doc.text(valLines, pageWidth - marginX - 3, cursorY, {
      align: "right",
    });

    const rowBottom = cursorY + (valLines.length - 1) * 4.5 + 2.3;
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.25);
    doc.line(marginX + 3, rowBottom, pageWidth - marginX - 3, rowBottom);

    return rowBottom + 4.8;
  };

  // =========================================================================
  // HALAMAN 1 — RINGKASAN EKSEKUTIF, TUJUAN (LANGKAH 1) & PROFIL RISIKO (LANGKAH 2)
  // =========================================================================
  let y = drawPageHeader(
    "Laporan Perencana Investasi Pintar",
    "Ringkasan Eksekutif (v0.3.0)"
  );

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

  // Bagian 1: Identitas & Parameter Tujuan Investasi (Langkah 1)
  y = drawSectionHeading(y, "1. Tujuan Investasi & Jadwal Evaluasi (Langkah 1)");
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

  y += 5;

  // Bagian 2: Profil Risiko & Alokasi Aset (Langkah 2)
  y = drawSectionHeading(y, "2. Profil Risiko & Alokasi Aset Ideal (Langkah 2)");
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
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Karakteristik Profil:", marginX + 3, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_BODY);
  const descLines = doc.splitTextToSize(
    riskSummary.profile.description,
    contentWidth - 6
  );
  doc.text(descLines, marginX + 3, y);
  y += descLines.length * 4.8 + 4;

  doc.setFillColor(...SLATE_BG);
  doc.setDrawColor(...SLATE_BORDER);
  const allocBoxHeight = 13 + riskSummary.profile.allocation.length * 6.8;
  doc.roundedRect(marginX, y, contentWidth, allocBoxHeight, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Saran Persentase Alokasi Aset Ideal:", marginX + 5, y + 6.5);

  let allocY = y + 13;
  riskSummary.profile.allocation.forEach((alloc) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...SLATE_BODY);
    doc.text(`• ${alloc.label}`, marginX + 6, allocY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...RUBY_CRIMSON);
    doc.text(`${alloc.percentage}%`, pageWidth - marginX - 6, allocY, {
      align: "right",
    });
    allocY += 6.5;
  });

  // =========================================================================
  // HALAMAN 2 — DETAIL PRODUK TERPILIH (LANGKAH 4) & PROYEKSI TAHUNAN
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Produk Terpilih & Proyeksi Tahunan",
    "Detail Perhitungan (v0.3.0)"
  );

  y = drawSectionHeading(y, "3. Detail Produk Investasi Terpilih (Langkah 4)");
  y = drawKeyValueRow(y, "Nama Produk Investasi", activeInstrument.name);
  if (activeInstrument.exampleProducts?.length) {
    y = drawKeyValueRow(
      y,
      "Contoh Produk di Indonesia",
      activeInstrument.exampleProducts.join(", ")
    );
  }
  y = drawKeyValueRow(
    y,
    "Kategori / Tingkat Risiko",
    `${activeInstrument.category} · ${activeInstrument.riskLevel}`
  );
  y = drawKeyValueRow(
    y,
    "Minimal Modal Investasi",
    activeInstrument.minInvestment || "-"
  );
  y = drawKeyValueRow(
    y,
    "Masa Pencairan (Likuiditas)",
    activeInstrument.liquidity || "-"
  );
  y = drawKeyValueRow(
    y,
    "Return Kotor / Pajak / Biaya",
    `${formatPercent(returnBreakdown.grossReturnPct, 2)} | Pajak -${formatPercent(
      returnBreakdown.taxDragPct,
      2
    )} | Biaya -${formatPercent(returnBreakdown.feeRatePct, 2)}`
  );
  y = drawKeyValueRow(
    y,
    "Return Bersih & Return Riil",
    `${formatPercent(returnBreakdown.netReturnPct, 2)} bersih · ${
      realReturnPct >= 0 ? "+" : ""
    }${formatPercent(realReturnPct, 2)} riil`,
    RUBY_CRIMSON
  );
  y = drawKeyValueRow(
    y,
    "Total Pokok Disetor & Profit Bersih",
    `${formatIDR(plan.totalPrincipal)} + Profit ${formatIDR(
      plan.estimatedNetProfit
    )}`
  );
  y = drawKeyValueRow(
    y,
    "Proyeksi Saldo Akhir",
    formatIDR(plan.projectedFinalBalance),
    SLATE_DARK
  );

  y += 4;

  // Bagian 4: Tabel Proyeksi Pertumbuhan Dana per Tahun
  y = drawSectionHeading(
    y,
    `4. Tabel Proyeksi Pertumbuhan Dana per Tahun (Tahun 1 – ${safeYears})`
  );

  if (yearlyRows.length <= 16) {
    doc.setFillColor(...SLATE_DARK);
    doc.rect(marginX, y, contentWidth, 7.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.8);
    doc.setTextColor(255, 255, 255);
    doc.text("Tahun", marginX + 4, y + 5.2);
    doc.text("Total Pokok Disetor", marginX + 68, y + 5.2, { align: "right" });
    doc.text("Akumulasi Profit", marginX + 120, y + 5.2, { align: "right" });
    doc.text("Proyeksi Saldo Akhir", pageWidth - marginX - 4, y + 5.2, {
      align: "right",
    });
    y += 7.5;

    yearlyRows.forEach((row, idx) => {
      const rowH = 6.3;
      if (idx % 2 === 0) {
        doc.setFillColor(...SLATE_BG);
        doc.rect(marginX, y, contentWidth, rowH, "F");
      }
      doc.setDrawColor(...SLATE_BORDER);
      doc.setLineWidth(0.2);
      doc.line(marginX, y + rowH, pageWidth - marginX, y + rowH);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(...SLATE_DARK);
      doc.text(`Tahun ${row.year}`, marginX + 4, y + 4.4);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...SLATE_BODY);
      doc.text(formatIDR(row.totalPrincipal), marginX + 68, y + 4.4, {
        align: "right",
      });
      doc.setTextColor(...RUBY_CRIMSON);
      doc.text(formatIDR(row.totalProfit), marginX + 120, y + 4.4, {
        align: "right",
      });
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...SLATE_DARK);
      doc.text(formatIDR(row.balance), pageWidth - marginX - 4, y + 4.4, {
        align: "right",
      });

      y += rowH;
    });
  } else {
    const halfCount = Math.ceil(yearlyRows.length / 2);
    const leftRows = yearlyRows.slice(0, halfCount);
    const rightRows = yearlyRows.slice(halfCount);
    const colGap = 6;
    const subWidth = (contentWidth - colGap) / 2;

    const drawCompactSubTable = (rows, startX, startY) => {
      let cy = startY;
      doc.setFillColor(...SLATE_DARK);
      doc.rect(startX, cy, subWidth, 6.8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(255, 255, 255);
      doc.text("Thn", startX + 3, cy + 4.6);
      doc.text("Pokok", startX + 44, cy + 4.6, { align: "right" });
      doc.text("Saldo Proyeksi", startX + subWidth - 3, cy + 4.6, {
        align: "right",
      });
      cy += 6.8;

      rows.forEach((row, idx) => {
        const rowH = 5.2;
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
        doc.text(`${row.year}`, startX + 3, cy + 3.7);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(...SLATE_BODY);
        doc.text(formatIDRCompact(row.totalPrincipal), startX + 44, cy + 3.7, {
          align: "right",
        });

        doc.setFont("helvetica", "bold");
        doc.setTextColor(...RUBY_CRIMSON);
        doc.text(
          formatIDRCompact(row.balance),
          startX + subWidth - 3,
          cy + 3.7,
          { align: "right" }
        );

        cy += rowH;
      });
    };

    drawCompactSubTable(leftRows, marginX, y);
    drawCompactSubTable(rightRows, marginX + subWidth + colGap, y);
  }

  // =========================================================================
  // HALAMAN 3 — STRESS TEST (LANGKAH 3), SYARAT & KETENTUAN, CHECKLIST EVALUASI
  // =========================================================================
  doc.addPage();
  const page3Title = "Stress Test, Syarat & Evaluasi";
  const page3Label = "Mitigasi Risiko & Panduan (v0.3.0)";
  y = drawPageHeader(page3Title, page3Label);

  y = drawSectionHeading(y, "5. Simulasi Skenario Pesimis / Stress Test (Langkah 3)");

  doc.setFillColor(...AMBER_BG);
  doc.setDrawColor(...AMBER_BORDER);
  doc.roundedRect(marginX, y, contentWidth, 54, 3, 3, "FD");

  let stY = y + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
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
  doc.setFontSize(10);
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
  doc.setFontSize(10);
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

  // Bagian 6: Platform Resmi, Syarat & Ketentuan Penting
  y = ensureSpace(y, 48, page3Title, page3Label);
  y = drawSectionHeading(
    y,
    `6. Platform Resmi & Syarat Ketentuan (${activeInstrument.shortName})`
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Platform Resmi yang Dapat Digunakan:", marginX + 3, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_BODY);
  const platformLines = doc.splitTextToSize(
    activeInstrument.platforms.join("  ·  "),
    contentWidth - 6
  );
  doc.text(platformLines, marginX + 3, y);
  y += platformLines.length * 4.8 + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...SLATE_DARK);
  doc.text("Syarat, Ketentuan & Aturan Penting Investasi:", marginX + 3, y);
  y += 5.5;

  const termsList = activeInstrument.requirements || activeInstrument.rules;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_BODY);
  termsList.forEach((rule) => {
    const lines = doc.splitTextToSize(`•  ${rule}`, contentWidth - 8);
    y = ensureSpace(y, lines.length * 4.8 + 4, page3Title, page3Label);
    doc.text(lines, marginX + 4, y);
    y += lines.length * 4.8 + 2.2;
  });

  y += 4;

  // Bagian 7: Jadwal & Checklist Evaluasi Berkala
  y = ensureSpace(y, 40, page3Title, page3Label);
  y = drawSectionHeading(
    y,
    `7. Jadwal & Checklist Evaluasi: ${evaluationSchedule.label}`
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_MUTED);
  const schedDescLines = doc.splitTextToSize(
    `Frekuensi Evaluasi: ${evaluationSchedule.intervalLabel} — ${evaluationSchedule.description}`,
    contentWidth - 6
  );
  doc.text(schedDescLines, marginX + 3, y);
  y += schedDescLines.length * 4.8 + 3;

  evaluationSchedule.checklist.forEach((item) => {
    const lines = doc.splitTextToSize(`[   ]  ${item}`, contentWidth - 8);
    y = ensureSpace(y, lines.length * 4.8 + 4, page3Title, page3Label);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...SLATE_DARK);
    doc.text(lines, marginX + 4, y);
    y += lines.length * 4.8 + 2.2;
  });

  // =========================================================================
  // FOOTER DI SELURUH HALAMAN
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
      "tracves v0.3.0 — Simulasi edukatif perencanaan investasi pribadi (100% Client-Side).",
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
