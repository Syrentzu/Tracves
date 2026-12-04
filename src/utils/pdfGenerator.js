"use client";

import {
  RISK_QUESTIONS,
  OJK_VERIFICATION_NOTE,
  getOrderedOptionsForQuestion,
} from "@/utils/riskScoring";
import {
  formatIDR,
  formatIDRCompact,
  formatPercent,
  formatDurationMonths,
  generateYearlyProjection,
  toSafeNumber,
} from "@/utils/investmentMath";

// Palet Warna Global v0.5.3: Deep Aqua + Soft Glacier + Warm Coral (WCAG 2.1 AA)
const GRAPHITE = [30, 41, 59]; // #1E293B Dark Slate
const GRAPHITE_BODY = [71, 85, 105]; // #475569 Muted Slate Body
const ZINC_MUTED = [71, 85, 105]; // #475569 Muted Slate
const ZINC_BORDER = [213, 229, 229]; // #D5E5E5 Aqua-Slate Tint Border
const CLOUD_BG = [244, 249, 249]; // #F4F9F9 Glacier White
const PURE_WHITE = [255, 255, 255]; // #FFFFFF Pure White
const STEEL = [13, 115, 119]; // #0D7377 Deep Aqua
const SEAFOAM = [20, 184, 166]; // #14B8A6 Bright Aqua Accent
const SEAFOAM_DARK = [13, 115, 119]; // #0D7377 Deep Aqua
const MINT_FROST = [230, 244, 244]; // #E6F4F4 Soft Glacier Tint
const MINT_BORDER = [184, 223, 223]; // #B8DFDF Soft Glacier Border
const AMBER_STRESS = [194, 75, 49]; // #C24B31 Warm Coral (WCAG AA on #FFF5F2)
const AMBER_DOT = [224, 109, 83]; // #E06D53 Soft Coral Accent Dot/Bar
const AMBER_BG = [255, 245, 242]; // #FFF5F2 Warm Coral Tint
const AMBER_BORDER = [250, 210, 200]; // #FAD2C8 Soft Coral Border

const OPTION_LETTERS = ["A", "B", "C", "D"];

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
 * Menghasilkan dan mengunduh dokumen PDF Laporan Rencana Investasi komprehensif (5 Halaman Presisi)
 * 100% di sisi browser (client-side) dengan palet Deep Aqua + Soft Glacier + Warm Coral + Anti-Overflow.
 */
export async function generateInvestmentPlanPDF({
  goalData,
  quizAnswers = {},
  quizOptionOrder = null,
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
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2; // 178mm
  const footerLineY = pageHeight - 14; // 283mm
  const maxContentY = pageHeight - 19; // 278mm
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
    const topY = 13;
    doc.setFillColor(...CLOUD_BG);
    doc.setDrawColor(...ZINC_BORDER);
    doc.roundedRect(marginX, topY, contentWidth, 24, 3, 3, "FD");

    const logoX = marginX + 6;
    const logoY = topY + 11.5;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.setTextColor(...GRAPHITE);
    doc.text("trac", logoX, logoY);
    const tracWidth = doc.getTextWidth("trac");

    doc.setTextColor(...STEEL);
    doc.text("ves", logoX + tracWidth, logoY);
    const vesWidth = doc.getTextWidth("ves");

    doc.setFillColor(...AMBER_DOT);
    doc.circle(logoX + tracWidth + vesWidth + 1.8, logoY - 1, 1.0, "F");

    doc.setFillColor(...GRAPHITE);
    doc.rect(logoX, logoY + 2.6, 8, 1.0, "F");
    doc.setFillColor(...STEEL);
    doc.rect(logoX + 9.2, logoY + 2.6, 8, 1.0, "F");
    doc.setFillColor(...AMBER_DOT);
    doc.rect(logoX + 18.4, logoY + 2.6, 5, 1.0, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(...ZINC_MUTED);
    doc.text("v0.5.3 · Client-Side Planner", logoX, topY + 20.5);

    const rightMaxW = 102;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(...GRAPHITE);
    const titleLines = doc.splitTextToSize(pageTitle, rightMaxW);
    doc.text(titleLines[0] || pageTitle, pageWidth - marginX - 6, topY + 8.5, {
      align: "right",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...ZINC_MUTED);
    doc.text(
      `${pageLabel} · ${generatedDate}`,
      pageWidth - marginX - 6,
      topY + 14.3,
      { align: "right" }
    );

    const goalText = `Tujuan: ${goalData?.goalName || "Tujuan Investasi"}`;
    const goalLines = doc.splitTextToSize(goalText, rightMaxW);
    doc.setTextColor(...GRAPHITE_BODY);
    doc.text(goalLines[0] || goalText, pageWidth - marginX - 6, topY + 19.6, {
      align: "right",
    });

    return topY + 30;
  };

  const drawSectionHeading = (cursorY, title) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.2);
    doc.setTextColor(...GRAPHITE);
    const headingLines = doc.splitTextToSize(String(title), contentWidth);
    doc.text(headingLines, marginX, cursorY);

    const lineY = cursorY + (headingLines.length - 1) * 5 + 2.4;
    doc.setDrawColor(...STEEL);
    doc.setLineWidth(0.8);
    doc.line(marginX, lineY, marginX + 26, lineY);

    doc.setDrawColor(...ZINC_BORDER);
    doc.setLineWidth(0.3);
    doc.line(marginX + 26, lineY, pageWidth - marginX, lineY);

    return lineY + 6;
  };

  const drawKeyValueRow = (cursorY, label, value, valueColor = GRAPHITE) => {
    const labelMaxW = 78;
    const valMaxW = 88;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const labelLines = doc.splitTextToSize(String(label), labelMaxW);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    const valLines = doc.splitTextToSize(String(value), valMaxW);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRAPHITE_BODY);
    doc.text(labelLines, marginX + 3, cursorY);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...valueColor);
    doc.text(valLines, pageWidth - marginX - 3, cursorY, {
      align: "right",
    });

    const maxLines = Math.max(labelLines.length, valLines.length);
    const rowBottom = cursorY + (maxLines - 1) * 4.4 + 2.4;
    doc.setDrawColor(...ZINC_BORDER);
    doc.setLineWidth(0.22);
    doc.line(marginX + 3, rowBottom, pageWidth - marginX - 3, rowBottom);

    return rowBottom + 4.8;
  };

  // =========================================================================
  // HALAMAN 1 — RINGKASAN EKSEKUTIF & TUJUAN INVESTASI (LANGKAH 1)
  // =========================================================================
  let y = drawPageHeader(
    "Ringkasan Eksekutif & Tujuan",
    "Halaman 1 — Sampul & Tujuan"
  );

  // Executive Hero Banner (Mint Frost)
  const heroSubText = plan.isCoveredByInitial
    ? "Modal awal sudah mencukupi untuk mencapai target dana tanpa setoran bulanan tambahan."
    : `Setoran rutin selama ${plan.months} bulan (${safeYears} tahun) pada ${activeInstrument.shortName}`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const heroLeftSubLines = doc.splitTextToSize(heroSubText, 96);
  const heroBoxHeight = Math.max(32, 22 + heroLeftSubLines.length * 4.3);

  doc.setFillColor(...MINT_FROST);
  doc.setDrawColor(...MINT_BORDER);
  doc.roundedRect(marginX, y, contentWidth, heroBoxHeight, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(...SEAFOAM_DARK);
  doc.text("KEBUTUHAN SETORAN RUTIN BULANAN", marginX + 6, y + 7.5);

  doc.setFontSize(19);
  doc.setTextColor(...GRAPHITE);
  doc.text(formatIDR(plan.monthlyContribution), marginX + 6, y + 16.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(heroLeftSubLines, marginX + 6, y + 23);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...ZINC_MUTED);
  doc.text("TARGET DANA MASA DEPAN (FV)", pageWidth - marginX - 6, y + 7.5, {
    align: "right",
  });
  doc.setFontSize(14.5);
  doc.setTextColor(...STEEL);
  doc.text(formatIDR(targetFV), pageWidth - marginX - 6, y + 16, {
    align: "right",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(
    `Return Bersih: ${formatPercent(returnBreakdown.netReturnPct, 2)}/thn`,
    pageWidth - marginX - 6,
    y + 23,
    { align: "right" }
  );

  y += heroBoxHeight + 9;

  // Bagian 1: Identitas & Parameter Tujuan Investasi
  y = drawSectionHeading(y, "1. Ringkasan Tujuan Keuangan & Jadwal Evaluasi");
  y = drawKeyValueRow(y, "Nama Tujuan Investasi", goalData?.goalName || "-");
  y = drawKeyValueRow(
    y,
    "Target Dana Awal (Present Value)",
    formatIDR(safeTargetPV)
  );
  y = drawKeyValueRow(
    y,
    "Target Dana Setelah Inflasi (Future Value)",
    formatIDR(targetFV),
    STEEL
  );
  y = drawKeyValueRow(
    y,
    "Selisih Dampak Inflasi",
    `+${formatIDR(Math.max(0, targetFV - safeTargetPV))}`,
    AMBER_STRESS
  );
  y = drawKeyValueRow(y, "Modal Awal Tersedia", formatIDR(safeInitial));
  y = drawKeyValueRow(
    y,
    "Jangka Waktu Investasi",
    `${safeYears} Tahun (${plan.months} Bulan)`
  );
  y = drawKeyValueRow(
    y,
    "Asumsi Inflasi Tahunan",
    `${formatPercent(safeInflation, 1)} / tahun`
  );
  y = drawKeyValueRow(
    y,
    "Jadwal Evaluasi Berkala",
    `${evaluationSchedule.label} (${evaluationSchedule.intervalLabel})`,
    STEEL
  );

  y += 5;

  // Bagian 2: Ringkasan Proyeksi Modal, Profit, & Saldo Akhir
  y = drawSectionHeading(y, "2. Ringkasan Posisi Modal & Target Pertumbuhan");

  const cardGap = 4;
  const cardW = (contentWidth - cardGap * 2) / 3;
  const summaryCards = [
    {
      title: "Total Pokok Disetor",
      value: formatIDR(plan.totalPrincipal),
      sub: `Modal awal + ${plan.months}x setoran`,
    },
    {
      title: "Estimasi Profit Bersih",
      value: formatIDR(plan.estimatedNetProfit),
      sub: `Compounding ${formatPercent(returnBreakdown.netReturnPct, 2)}/thn`,
    },
    {
      title: "Proyeksi Saldo Akhir",
      value: formatIDR(plan.projectedFinalBalance),
      sub: `Return riil ${realReturnPct >= 0 ? "+" : ""}${formatPercent(
        realReturnPct,
        2
      )}/thn`,
    },
  ];

  const cardH = 26;
  summaryCards.forEach((card, idx) => {
    const cx = marginX + idx * (cardW + cardGap);
    if (idx === 1) {
      doc.setFillColor(...MINT_FROST);
      doc.setDrawColor(...MINT_BORDER);
    } else {
      doc.setFillColor(...PURE_WHITE);
      doc.setDrawColor(...ZINC_BORDER);
    }
    doc.roundedRect(cx, y, cardW, cardH, 2.5, 2.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...ZINC_MUTED);
    doc.text(card.title, cx + 4, y + 6.5);

    doc.setFontSize(11);
    doc.setTextColor(...(idx === 1 ? SEAFOAM_DARK : GRAPHITE));
    const valLines = doc.splitTextToSize(card.value, cardW - 8);
    doc.text(valLines[0], cx + 4, y + 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAPHITE_BODY);
    const subLines = doc.splitTextToSize(card.sub, cardW - 8);
    doc.text(subLines[0], cx + 4, y + 21);
  });

  y += cardH + 7;

  // Catatan Ringkas Eksekutif
  const execNote = `Berdasarkan profil risiko ${riskSummary.profile.name} dan instrumen pilihan ${activeInstrument.name}, strategi utama Anda berfokus pada disiplin setoran ${formatIDR(plan.monthlyContribution)} per bulan serta evaluasi rutin ${evaluationSchedule.shortLabel.toLowerCase()} agar daya beli target ${formatIDR(safeTargetPV)} tetap terjaga menjadi ${formatIDR(targetFV)} dalam ${safeYears} tahun.`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const execNoteLines = doc.splitTextToSize(execNote, contentWidth - 10);
  const execBoxH = 11 + execNoteLines.length * 4.5;

  doc.setFillColor(...CLOUD_BG);
  doc.setDrawColor(...ZINC_BORDER);
  doc.roundedRect(marginX, y, contentWidth, execBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE);
  doc.text("Ringkasan Arah Strategi:", marginX + 5, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(execNoteLines, marginX + 5, y + 12);

  // =========================================================================
  // HALAMAN 2 — ANALISIS PROFIL RISIKO & RINCIAN JAWABAN KUESIONER (LANGKAH 2)
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Profil Risiko & Jawaban Kuesioner",
    "Halaman 2 — Analisis Profil"
  );

  y = drawSectionHeading(
    y,
    `3. Hasil Profil Risiko: ${riskSummary.profile.name} (Skor ${riskSummary.totalScore}/${riskSummary.maxScore})`
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...STEEL);
  const taglineLines = doc.splitTextToSize(
    riskSummary.profile.tagline,
    contentWidth - 4
  );
  doc.text(taglineLines, marginX + 2, y);
  y += taglineLines.length * 4.5 + 1.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE_BODY);
  const profileDescLines = doc.splitTextToSize(
    riskSummary.profile.description,
    contentWidth - 4
  );
  doc.text(profileDescLines, marginX + 2, y);
  y += profileDescLines.length * 4.4 + 4;

  // Kotak Alokasi Aset Ideal (Proporsional Bar + Legend)
  const allocList = riskSummary.profile.allocation || [];
  const allocRows = Math.ceil(allocList.length / 2);
  const allocBoxH = 18 + allocRows * 5.6;

  doc.setFillColor(...CLOUD_BG);
  doc.setDrawColor(...ZINC_BORDER);
  doc.roundedRect(marginX, y, contentWidth, allocBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE);
  doc.text("Rekomendasi Alokasi Aset Ideal:", marginX + 5, y + 6);

  // Segmented Allocation Bar
  const barX = marginX + 5;
  const barY = y + 9;
  const barTotalW = contentWidth - 10;
  let segX = barX;
  const segPalette = [STEEL, SEAFOAM, AMBER_DOT, GRAPHITE];
  allocList.forEach((alloc, idx) => {
    const segW = (barTotalW * alloc.percentage) / 100;
    const col = segPalette[idx % segPalette.length];
    doc.setFillColor(...col);
    doc.rect(segX, barY, segW, 3.2, "F");
    segX += segW;
  });

  // Legend 2 kolom
  const legColW = (contentWidth - 14) / 2;
  allocList.forEach((alloc, idx) => {
    const colIdx = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const lx = marginX + 5 + colIdx * (legColW + 4);
    const ly = y + 17 + rowIdx * 5.4;

    const col = segPalette[idx % segPalette.length];
    doc.setFillColor(...col);
    doc.circle(lx + 1.5, ly - 1, 1.3, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...GRAPHITE_BODY);
    const labelShort = doc.splitTextToSize(alloc.label, legColW - 14);
    doc.text(labelShort[0], lx + 4.5, ly);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...STEEL);
    doc.text(`${alloc.percentage}%`, lx + legColW, ly, { align: "right" });
  });

  y += allocBoxH + 7;

  // Rincian Seluruh 5 Jawaban Kuesioner
  y = drawSectionHeading(y, "4. Rincian Jawaban Kuesioner Profil Risiko (5 Pertanyaan)");

  RISK_QUESTIONS.forEach((q, qIdx) => {
    const selectedScore = Number(quizAnswers?.[q.id] || 0);
    const orderedOpts = getOrderedOptionsForQuestion(q, quizOptionOrder);
    const optIndex = orderedOpts.findIndex((o) => o.score === selectedScore);
    const chosenOpt = optIndex >= 0 ? orderedOpts[optIndex] : null;
    const optLetter = optIndex >= 0 ? OPTION_LETTERS[optIndex] : "-";

    const qHeader = `${qIdx + 1}. ${q.category}: ${q.question}`;
    const ansText = chosenOpt
      ? `Pilihan ${optLetter} (Skor ${chosenOpt.score}): ${chosenOpt.label}`
      : "Belum dipilih (menggunakan skor dasar)";

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    const qLines = doc.splitTextToSize(qHeader, contentWidth - 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    const aLines = doc.splitTextToSize(ansText, contentWidth - 8);

    const cardHeight = 5.5 + qLines.length * 3.8 + aLines.length * 3.8 + 2.5;
    if (y + cardHeight > maxContentY) return;

    doc.setFillColor(...PURE_WHITE);
    doc.setDrawColor(...ZINC_BORDER);
    doc.roundedRect(marginX, y, contentWidth, cardHeight, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(...GRAPHITE);
    doc.text(qLines, marginX + 4, y + 5);

    const ansY = y + 5 + qLines.length * 3.8 + 0.8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...STEEL);
    doc.text(aLines, marginX + 4, ansY);

    y += cardHeight + 3;
  });

  // =========================================================================
  // HALAMAN 3 — SIMULASI SKENARIO NORMAL VS STRESS TEST (LANGKAH 3)
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Simulasi Skenario & Stress Test",
    "Halaman 3 — Uji Ketahanan"
  );

  y = drawSectionHeading(
    y,
    "5. Perbandingan Asumsi Skenario Normal vs Stress Test (Langkah 3)"
  );

  const halfW = (contentWidth - 6) / 2;
  const compBoxH = 44;

  // Kotak Kiri: Skenario Normal (Mint Frost / Steel)
  doc.setFillColor(...MINT_FROST);
  doc.setDrawColor(...MINT_BORDER);
  doc.roundedRect(marginX, y, halfW, compBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...STEEL);
  doc.text("SKENARIO NORMAL (ACUAN)", marginX + 5, y + 7.5);

  const drawBoxStat = (bx, by, lbl, val, valCol = GRAPHITE) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...GRAPHITE_BODY);
    doc.text(lbl, bx + 5, by);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...valCol);
    doc.text(val, bx + halfW - 5, by, { align: "right" });
  };

  drawBoxStat(
    marginX,
    y + 15,
    "Return Bersih / Thn",
    formatPercent(returnBreakdown.netReturnPct, 2),
    STEEL
  );
  drawBoxStat(
    marginX,
    y + 22,
    "Inflasi Tahunan",
    formatPercent(safeInflation, 1)
  );
  drawBoxStat(marginX, y + 29, "Target Dana (FV)", formatIDR(targetFV));
  drawBoxStat(
    marginX,
    y + 36,
    "Setoran Rutin / Bln",
    formatIDR(plan.monthlyContribution),
    GRAPHITE
  );

  // Kotak Kanan: Skenario Stress Test (Muted Amber)
  const rightBoxX = marginX + halfW + 6;
  doc.setFillColor(...AMBER_BG);
  doc.setDrawColor(...AMBER_BORDER);
  doc.roundedRect(rightBoxX, y, halfW, compBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...AMBER_STRESS);
  doc.text("SKENARIO STRESS TEST (PESIMIS)", rightBoxX + 5, y + 7.5);

  drawBoxStat(
    rightBoxX,
    y + 15,
    `Return (${formatPercent(stressConfig.returnDeltaPct, 1)})`,
    formatPercent(stressResult.stressedNetReturnPct, 2),
    AMBER_STRESS
  );
  drawBoxStat(
    rightBoxX,
    y + 22,
    `Inflasi (+${formatPercent(stressConfig.inflationDeltaPct, 1)})`,
    formatPercent(stressResult.stressedInflationPct, 1),
    AMBER_STRESS
  );
  drawBoxStat(
    rightBoxX,
    y + 29,
    "Target Dana Stres",
    formatIDR(stressResult.stressedTargetFV),
    AMBER_STRESS
  );
  drawBoxStat(
    rightBoxX,
    y + 36,
    "Setoran Tetap / Bln",
    formatIDR(plan.monthlyContribution),
    GRAPHITE
  );

  y += compBoxH + 8;

  // Bagian 6: Dampak Keterlambatan & Selisih Dana
  y = drawSectionHeading(y, "6. Analisis Dampak Waktu & Beban Inflasi Tambahan");

  y = drawKeyValueRow(
    y,
    "Selisih Kenaikan Target Akibat Lonjakan Inflasi",
    `+${formatIDR(Math.max(0, stressResult.stressedTargetFV - targetFV))}`,
    AMBER_STRESS
  );
  y = drawKeyValueRow(
    y,
    "Waktu Pencapaian Target Jika Setoran Tetap",
    stressResult.isUnreachableWithinCap
      ? "> 100 tahun (target belum terkejar)"
      : formatDurationMonths(stressResult.reachedMonths)
  );

  const delayLabelText = stressResult.isUnreachableWithinCap
    ? "Membutuhkan penambahan setoran rutin bulanan"
    : stressResult.delayMonths > 0
    ? `Terlambat ${formatDurationMonths(stressResult.delayMonths)} dari rencana`
    : stressResult.delayMonths === 0
    ? "Tetap tepat waktu sesuai rencana awal"
    : `Lebih cepat ${formatDurationMonths(Math.abs(stressResult.delayMonths))}`;

  y = drawKeyValueRow(
    y,
    "Dampak Keterlambatan Pencapaian Target",
    delayLabelText,
    stressResult.delayMonths > 0 || stressResult.isUnreachableWithinCap
      ? AMBER_STRESS
      : SEAFOAM_DARK
  );

  y += 6;

  // Kotak Rekomendasi Penyesuaian Setoran Bulanan
  const solutionHeadline =
    stressResult.extraMonthlyNeeded > 0
      ? `Rekomendasi Buffer Keamanan: +${formatIDR(
          stressResult.extraMonthlyNeeded
        )} / bulan`
      : "Posisi Setoran & Modal Awal Sudah Tangguh";

  const solutionDetail =
    stressResult.extraMonthlyNeeded > 0
      ? `Untuk menjaga target dana tetap tercapai tepat waktu dalam ${safeYears} tahun meskipun imbal hasil turun ${formatPercent(
          Math.abs(stressConfig.returnDeltaPct),
          1
        )} dan inflasi naik +${formatPercent(
          stressConfig.inflationDeltaPct,
          1
        )}, Anda disarankan menaikkan setoran rutin bulanan menjadi ${formatIDR(
          stressResult.requiredMonthlyOnTime
        )}/bulan.`
      : `Modal awal sebesar ${formatIDR(
          safeInitial
        )} dan rencana setoran rutin saat ini sudah memiliki ketahanan memadai untuk menyerap skenario penurunan return dan kenaikan inflasi tanpa menunda target ${safeYears} tahun.`;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.8);
  const solDetailLines = doc.splitTextToSize(solutionDetail, contentWidth - 12);
  const solBoxH = 22 + solDetailLines.length * 4.6;

  doc.setFillColor(...MINT_FROST);
  doc.setDrawColor(...MINT_BORDER);
  doc.roundedRect(marginX, y, contentWidth, solBoxH, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...SEAFOAM_DARK);
  doc.text(solutionHeadline, marginX + 6, y + 8.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.8);
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(solDetailLines, marginX + 6, y + 15.5);

  y += solBoxH + 8;

  // Tips Mitigasi Praktis
  const mitigationItems = [
    "Lakukan penyesuaian setoran (step-up contribution) setiap kali ada kenaikan gaji atau penghasilan tahunan.",
    "Manfaatkan bonus atau THR sebagai top-up lump sum untuk memangkas dampak keterlambatan saat pasar melemah.",
    "Tetap jaga dana darurat likuid terpisah agar investasi jangka panjang tidak perlu dicairkan saat nilai sedang turun.",
  ];

  doc.setFillColor(...CLOUD_BG);
  doc.setDrawColor(...ZINC_BORDER);
  let mitTextTotalH = 12;
  const wrappedMitItems = mitigationItems.map((item) => {
    const lines = doc.splitTextToSize(`•  ${item}`, contentWidth - 12);
    mitTextTotalH += lines.length * 4.5 + 2;
    return lines;
  });

  if (y + mitTextTotalH <= maxContentY) {
    doc.roundedRect(marginX, y, contentWidth, mitTextTotalH, 2.5, 2.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...GRAPHITE);
    doc.text("Langkah Mitigasi Praktis:", marginX + 6, y + 7);

    let mitY = y + 13;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.4);
    doc.setTextColor(...GRAPHITE_BODY);
    wrappedMitItems.forEach((lines) => {
      doc.text(lines, marginX + 6, mitY);
      mitY += lines.length * 4.5 + 2;
    });
  }

  // =========================================================================
  // HALAMAN 4 — DETAIL PRODUK INVESTASI TERPILIH (LANGKAH 4)
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Detail Produk Investasi Terpilih",
    "Halaman 4 — Spesifikasi Produk"
  );

  y = drawSectionHeading(y, `7. Spesifikasi Produk: ${activeInstrument.name}`);

  y = drawKeyValueRow(y, "Nama Produk Investasi", activeInstrument.name);
  y = drawKeyValueRow(
    y,
    "Kategori & Tingkat Risiko",
    `${activeInstrument.category} · ${activeInstrument.riskLevel}`
  );
  if (activeInstrument.exampleProducts?.length) {
    y = drawKeyValueRow(
      y,
      "Contoh Produk Nyata di Indonesia",
      activeInstrument.exampleProducts.join(" · ")
    );
  }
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
    "Estimasi Return Kotor Tahunan",
    formatPercent(returnBreakdown.grossReturnPct, 2)
  );
  y = drawKeyValueRow(
    y,
    `Pajak (${activeInstrument.taxLabel})`,
    `-${formatPercent(returnBreakdown.taxDragPct, 2)}`,
    AMBER_STRESS
  );
  y = drawKeyValueRow(
    y,
    `Biaya Pengelolaan (${activeInstrument.feeLabel})`,
    `-${formatPercent(returnBreakdown.feeRatePct, 2)}`,
    AMBER_STRESS
  );
  y = drawKeyValueRow(
    y,
    "Estimasi Return Bersih Tahunan",
    formatPercent(returnBreakdown.netReturnPct, 2),
    STEEL
  );
  y = drawKeyValueRow(
    y,
    "Return Riil (Setelah Inflasi)",
    `${realReturnPct >= 0 ? "+" : ""}${formatPercent(realReturnPct, 2)} / tahun`,
    realReturnPct >= 0 ? SEAFOAM_DARK : AMBER_STRESS
  );

  y += 5;

  // Platform Resmi + Verifikasi OJK
  y = drawSectionHeading(y, "8. Aplikasi / Platform Resmi & Syarat Ketentuan");

  const platformStr = (activeInstrument.platforms || []).join("  ·  ");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const platLines = doc.splitTextToSize(platformStr, contentWidth - 10);
  doc.setFontSize(8.2);
  const ojkLines = doc.splitTextToSize(OJK_VERIFICATION_NOTE, contentWidth - 10);
  const platBoxH = 14 + platLines.length * 4.2 + ojkLines.length * 3.8 + 2.5;

  doc.setFillColor(...MINT_FROST);
  doc.setDrawColor(...MINT_BORDER);
  doc.roundedRect(marginX, y, contentWidth, platBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE);
  doc.text(
    "Aplikasi / Platform Resmi (Berizin OJK / Kemenkeu / LPS):",
    marginX + 5,
    y + 6
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...STEEL);
  doc.text(platLines, marginX + 5, y + 11.5);

  const ojkNoteY = y + 11.5 + platLines.length * 4.2 + 1.5;
  doc.setFontSize(8.2);
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(ojkLines, marginX + 5, ojkNoteY);

  y += platBoxH + 5;

  // Syarat & Ketentuan Penting
  const termsList = activeInstrument.requirements || activeInstrument.rules || [];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  let termsBoxH = 12;
  const wrappedTerms = termsList.map((rule) => {
    const lines = doc.splitTextToSize(`•  ${rule}`, contentWidth - 10);
    termsBoxH += lines.length * 4.2 + 1.8;
    return lines;
  });

  const availForTerms = Math.max(24, maxContentY - y);
  const finalTermsBoxH = Math.min(termsBoxH, availForTerms);

  doc.setFillColor(...CLOUD_BG);
  doc.setDrawColor(...ZINC_BORDER);
  doc.roundedRect(marginX, y, contentWidth, finalTermsBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAPHITE);
  doc.text("Syarat, Ketentuan & Catatan Operasional:", marginX + 5, y + 6.2);

  let termY = y + 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRAPHITE_BODY);
  wrappedTerms.forEach((lines) => {
    if (termY + lines.length * 4.2 <= y + finalTermsBoxH - 2) {
      doc.text(lines, marginX + 5, termY);
      termY += lines.length * 4.2 + 1.8;
    }
  });

  // =========================================================================
  // HALAMAN 5 — PROYEKSI TAHUNAN, CHECKLIST EVALUASI, DISCLAIMER & KREDIT
  // =========================================================================
  doc.addPage();
  y = drawPageHeader(
    "Proyeksi Tahunan & Evaluasi",
    "Halaman 5 — Proyeksi & Kredit"
  );

  y = drawSectionHeading(
    y,
    `9. Tabel Proyeksi Pertumbuhan Dana (Tahun 1 – ${safeYears})`
  );

  if (yearlyRows.length <= 16) {
    doc.setFillColor(...STEEL);
    doc.rect(marginX, y, contentWidth, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.2);
    doc.setTextColor(255, 255, 255);
    doc.text("Tahun", marginX + 4, y + 4.8);
    doc.text("Total Pokok Disetor", marginX + 68, y + 4.8, { align: "right" });
    doc.text("Akumulasi Profit", marginX + 120, y + 4.8, { align: "right" });
    doc.text("Proyeksi Saldo Akhir", pageWidth - marginX - 4, y + 4.8, {
      align: "right",
    });
    y += 7;

    const rowH = yearlyRows.length > 12 ? 5.2 : 5.8;
    yearlyRows.forEach((row, idx) => {
      if (idx % 2 === 0) {
        doc.setFillColor(...CLOUD_BG);
        doc.rect(marginX, y, contentWidth, rowH, "F");
      }
      doc.setDrawColor(...ZINC_BORDER);
      doc.setLineWidth(0.18);
      doc.line(marginX, y + rowH, pageWidth - marginX, y + rowH);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(...GRAPHITE);
      doc.text(`Tahun ${row.year}`, marginX + 4, y + rowH - 1.7);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...GRAPHITE_BODY);
      doc.text(
        formatIDR(row.totalPrincipal),
        marginX + 68,
        y + rowH - 1.7,
        { align: "right" }
      );
      doc.setTextColor(...SEAFOAM_DARK);
      doc.text(formatIDR(row.totalProfit), marginX + 120, y + rowH - 1.7, {
        align: "right",
      });
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...GRAPHITE);
      doc.text(
        formatIDR(row.balance),
        pageWidth - marginX - 4,
        y + rowH - 1.7,
        { align: "right" }
      );

      y += rowH;
    });
  } else {
    const halfCount = Math.ceil(yearlyRows.length / 2);
    const leftRows = yearlyRows.slice(0, halfCount);
    const rightRows = yearlyRows.slice(halfCount);
    const colGap = 6;
    const subWidth = (contentWidth - colGap) / 2;
    const rowH = 4.6;

    const drawCompactSubTable = (rows, startX, startY) => {
      let cy = startY;
      doc.setFillColor(...STEEL);
      doc.rect(startX, cy, subWidth, 6.2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text("Thn", startX + 3, cy + 4.3);
      doc.text("Pokok", startX + 44, cy + 4.3, { align: "right" });
      doc.text("Saldo Proyeksi", startX + subWidth - 3, cy + 4.3, {
        align: "right",
      });
      cy += 6.2;

      rows.forEach((row, idx) => {
        if (idx % 2 === 0) {
          doc.setFillColor(...CLOUD_BG);
          doc.rect(startX, cy, subWidth, rowH, "F");
        }
        doc.setDrawColor(...ZINC_BORDER);
        doc.setLineWidth(0.15);
        doc.line(startX, cy + rowH, startX + subWidth, cy + rowH);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        doc.setTextColor(...GRAPHITE);
        doc.text(`${row.year}`, startX + 3, cy + rowH - 1.3);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(...GRAPHITE_BODY);
        doc.text(
          formatIDRCompact(row.totalPrincipal),
          startX + 44,
          cy + rowH - 1.3,
          { align: "right" }
        );

        doc.setFont("helvetica", "bold");
        doc.setTextColor(...SEAFOAM_DARK);
        doc.text(
          formatIDRCompact(row.balance),
          startX + subWidth - 3,
          cy + rowH - 1.3,
          { align: "right" }
        );

        cy += rowH;
      });
      return cy;
    };

    const leftEnd = drawCompactSubTable(leftRows, marginX, y);
    const rightEnd = drawCompactSubTable(rightRows, marginX + subWidth + colGap, y);
    y = Math.max(leftEnd, rightEnd);
  }

  y += 6;

  // Bagian 10: Checklist Evaluasi Berkala
  y = drawSectionHeading(
    y,
    `10. Checklist Evaluasi Berkala: ${evaluationSchedule.label}`
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...ZINC_MUTED);
  const schedIntro = `${evaluationSchedule.intervalLabel} — ${evaluationSchedule.description}`;
  const schedIntroLines = doc.splitTextToSize(schedIntro, contentWidth - 4);
  doc.text(schedIntroLines, marginX + 2, y);
  y += schedIntroLines.length * 4 + 2.5;

  evaluationSchedule.checklist.forEach((item) => {
    const lines = doc.splitTextToSize(item, contentWidth - 11);
    const needed = lines.length * 4.1 + 1.8;
    if (y + needed > maxContentY - 28) return;

    // Checkbox vector kotak rapi
    doc.setDrawColor(...STEEL);
    doc.setLineWidth(0.35);
    doc.rect(marginX + 2, y - 2.8, 3.2, 3.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.9);
    doc.setTextColor(...GRAPHITE);
    doc.text(lines, marginX + 7.5, y);
    y += needed;
  });

  // Kotak Disclaimer & Kredit Resmi v0.5.3 di bagian bawah Halaman 5
  const creditText =
    "Catatan & Kredit: Proyek tracves (v0.5.3) ini dibuat hanya untuk iseng-isengan dan eksplorasi belajar semata, bukan proyek komersial dan belum diseriusin. Seluruh perhitungan bersifat simulasi edukatif.";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.6);
  const creditLines = doc.splitTextToSize(creditText, contentWidth - 10);
  const creditBoxH = 9.5 + creditLines.length * 3.9;
  const creditY = Math.max(y + 3, maxContentY - creditBoxH);

  doc.setFillColor(...MINT_FROST);
  doc.setDrawColor(...MINT_BORDER);
  doc.roundedRect(marginX, creditY, contentWidth, creditBoxH, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(...STEEL);
  doc.text("Disclaimer & Kredit Aplikasi (tracves v0.5.3)", marginX + 5, creditY + 5.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAPHITE_BODY);
  doc.text(creditLines, marginX + 5, creditY + 9.5);

  // =========================================================================
  // FOOTER DI SELURUH 5 HALAMAN
  // =========================================================================
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...ZINC_BORDER);
    doc.setLineWidth(0.3);
    doc.line(marginX, footerLineY, pageWidth - marginX, footerLineY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(...ZINC_MUTED);
    doc.text(
      "tracves v0.5.3 — Simulasi edukatif perencanaan investasi pribadi (100% Client-Side).",
      marginX,
      pageHeight - 8.5
    );
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...GRAPHITE);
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
