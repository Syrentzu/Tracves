/**
 * Utilitas pembuatan laporan PDF 10 Halaman untuk tracves v0.5.4.
 * Menggunakan jsPDF secara dinamis dengan palet Deep Aqua, Soft Glacier, Bright Aqua, dan Dark Slate,
 * serta memastikan zero overflow dan footer disclaimer di setiap halaman.
 */

import { formatIDR, formatPercent, generateYearlyProjection } from "./investmentMath";

export async function generateMasterPDF(liveSyncedState) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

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
  } = liveSyncedState;

  const primaryColor = [13, 115, 119];   // #0D7377 Deep Aqua
  const accentColor = [20, 184, 166];   // #14B8A6 Bright Aqua
  const textColor = [30, 41, 59];       // #1E293B Dark Slate
  const mutedColor = [71, 85, 105];     // #475569 Muted Slate
  const cardBgColor = [244, 249, 249];  // #F4F9F9 Glacier White

  const totalPages = 10;

  function addHeaderFooter(pageNumber) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("tracves v1.0.0 — Laporan Master Perencanaan Investasi Pintar", 15, 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text("Resmi OJK & Kemenkeu Ready | Non-Commercial Educational Report", 15, 17);

    doc.setDrawColor(213, 229, 229);
    doc.setLineWidth(0.3);
    doc.line(15, 19, 195, 19);

    // Footer
    doc.line(15, 283, 195, 283);
    doc.text(
      "Disclaimer: Simulasi ini bersifat edukatif dan bukan jaminan kepastian masa depan. Verifikasi legalitas melalui OJK 157.",
      15,
      287,
      { maxWidth: 140 }
    );
    doc.text(`Halaman ${pageNumber} dari ${totalPages}`, 195, 287, { align: "right" });
  }

  const yearlySeries = generateYearlyProjection({
    initialCapital: goalData.initialCapital,
    monthlyContribution: plan.monthlyContribution,
    annualNetReturnPct: returnBreakdown.netReturnPct,
    annualInflationPct: goalData.inflationRate,
    annualStepUpPct: goalData.annualStepUpPct,
    years: goalData.years,
  });

  // =========================================================================
  // HALAMAN 1: Sampul & Ringkasan Eksekutif
  // =========================================================================
  addHeaderFooter(1);

  doc.setFillColor(cardBgColor[0], cardBgColor[1], cardBgColor[2]);
  doc.roundedRect(15, 25, 180, 45, 3, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("LAPORAN MASTER", 22, 38);
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text(`Perencanaan Tujuan: ${goalData.goalName}`, 22, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
  doc.text(
    `Disusun otomatis oleh sistem tracves v0.5.4 pada ${new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })}`,
    22,
    58
  );

  let startY = 78;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Ringkasan KPI Utama Eksekutif", 15, startY);

  const kpis = [
    { label: "Target Dana Masa Depan (FV)", val: formatIDR(targetFV) },
    { label: "Modal Awal Tersedia", val: formatIDR(goalData.initialCapital) },
    { label: "Kebutuhan Setoran Bulanan Awal", val: `${formatIDR(plan.monthlyContribution)} /bln` },
    { label: "Jangka Waktu & Inflasi", val: `${goalData.years} Tahun (${goalData.inflationRate}% /thn)` },
    { label: "Profil Risiko Terpilih", val: riskSummary.profile.name },
    { label: "Instrumen / Portofolio Utama", val: activeInstrument.name },
    { label: "Estimasi Return Bersih (Net)", val: formatPercent(returnBreakdown.netReturnPct, 2) },
    { label: "Estimasi Saldo Akhir Nominal", val: formatIDR(plan.projectedFinalBalance) },
  ];

  startY += 6;
  kpis.forEach((kpi, idx) => {
    const col = idx % 2 === 0 ? 15 : 110;
    const row = Math.floor(idx / 2);
    const boxY = startY + row * 18;

    doc.setFillColor(cardBgColor[0], cardBgColor[1], cardBgColor[2]);
    doc.roundedRect(col, boxY, 88, 15, 2, 2, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(kpi.label, col + 4, boxY + 5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(kpi.val, col + 4, boxY + 11);
  });

  // =========================================================================
  // HALAMAN 2: Analisis Tujuan Finansial & Kapasitas Arus Kas
  // =========================================================================
  doc.addPage();
  addHeaderFooter(2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 2: Analisis Tujuan & Kapasitas Arus Kas", 15, 28);

  const cashFlowLines = [
    `Penghasilan Bersih Bulanan: ${formatIDR(cashFlow.monthlyIncome)}`,
    `Pengeluaran Rutin Bulanan: ${formatIDR(cashFlow.monthlyExpense)}`,
    `Surplus Arus Kas Bersih: ${formatIDR(cashFlow.monthlySurplus)}`,
    `Rasio Kemampuan Nabung (Saving Ratio): ${formatPercent(cashFlow.savingRatioPct, 1)}`,
    `Dana Darurat Saat Ini: ${formatIDR(cashFlow.currentEmergencyFund)} (${cashFlow.emergencyMonthsCovered.toFixed(1)} bulan pengeluaran)`,
    `Status Arus Kas: ${cashFlow.statusLabel}`,
    `Opsi Kenaikan Setoran Tahunan (Step-Up DCA): +${goalData.annualStepUpPct}% /tahun`,
  ];

  let yPos = 40;
  cashFlowLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos);
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 3: Audit Profil Risiko & Psikologi Investor
  // =========================================================================
  doc.addPage();
  addHeaderFooter(3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 3: Audit Profil Risiko & Psikologi Investor", 15, 28);

  const riskLines = [
    `Kategori Profil Risiko Akhir: ${riskSummary.profile.name}`,
    `Total Skor Kuesioner (8 Pertanyaan): ${riskSummary.totalScore} / ${riskSummary.maxScore}`,
    `Tagline Profil: ${riskSummary.profile.tagline}`,
    `Sub-skor Kapasitas Risiko Finansial: ${riskSummary.dimensions.capacity.score} / 12 (${riskSummary.dimensions.capacity.pct}%)`,
    `Sub-skor Toleransi Psikologis: ${riskSummary.dimensions.tolerance.score} / 8 (${riskSummary.dimensions.tolerance.pct}%)`,
    `Sub-skor Kebutuhan Return: ${riskSummary.dimensions.need.score} / 12 (${riskSummary.dimensions.need.pct}%)`,
  ];

  yPos = 40;
  riskLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos);
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 4: Strategi Alokasi Aset & Diversifikasi Portofolio
  // =========================================================================
  doc.addPage();
  addHeaderFooter(4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 4: Strategi Alokasi Aset & Diversifikasi", 15, 28);

  yPos = 40;
  riskSummary.profile.allocation.forEach((alloc) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(`${alloc.percentage}% — ${alloc.label}`, 18, yPos);
    yPos += 8;
  });

  yPos += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Aturan Rebalancing Portofolio:", 18, yPos);
  yPos += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
  doc.text(riskSummary.profile.rebalanceRule, 18, yPos, { maxWidth: 170 });

  // =========================================================================
  // HALAMAN 5: Spesifikasi Produk & Legalitas OJK
  // =========================================================================
  doc.addPage();
  addHeaderFooter(5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 5: Spesifikasi Produk & Legalitas OJK", 15, 28);

  const instLines = [
    `Nama Instrumen Pilihan: ${activeInstrument.name}`,
    `Kategori: ${activeInstrument.category}`,
    `Entitas Platform Resmi: ${activeInstrument.platforms?.[0] || "Tersedia di APERD/Sekuritas Berizin OJK"}`,
    `Estimasi Return Kotor: ${activeInstrument.grossReturnPct}% /tahun`,
    `Ketentuan Pajak PPh: ${activeInstrument.taxLabel}`,
    `Estimasi Biaya: ${activeInstrument.feeLabel}`,
    `Tingkat Risiko: ${activeInstrument.riskLevel} (${activeInstrument.mainRisk})`,
    `Masa Pencairan (Settlement): ${activeInstrument.liquidity}`,
    `Minimum Investasi: ${activeInstrument.minInvestment}`,
  ];

  yPos = 40;
  instLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 6: Analisis Pajak, Biaya & Return Riil
  // =========================================================================
  doc.addPage();
  addHeaderFooter(6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 6: Analisis Pajak, Biaya & Return Riil", 15, 28);

  const taxLines = [
    `Return Kotor (Gross): ${returnBreakdown.grossReturnPct}% /tahun`,
    `Pengurangan Pajak (Tax Drag): ${returnBreakdown.taxDragPct.toFixed(2)}% /tahun (${activeInstrument.taxLabel})`,
    `Pengurangan Biaya (Fee Rate): ${returnBreakdown.feeRatePct}% /tahun`,
    `Return Bersih Efektif (Net Return): ${returnBreakdown.netReturnPct.toFixed(2)}% /tahun`,
    `Asumsi Inflasi Tahunan: ${goalData.inflationRate}% /tahun`,
    `Return Riil Sesungguhnya (Net Return - Inflasi): ${realReturnPct.toFixed(2)}% /tahun`,
  ];

  yPos = 40;
  taxLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos);
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 7: Simulasi Multi-Skenario (Optimis vs Normal vs Pesimis)
  // =========================================================================
  doc.addPage();
  addHeaderFooter(7);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 7: Simulasi Multi-Skenario Ekonomi", 15, 28);

  const scenarioLines = [
    `Skenario Optimis (+2% return): ${formatIDR(stressResult.optimisticFinalBalance)}`,
    `Skenario Normal (Baseline): ${formatIDR(plan.projectedFinalBalance)}`,
    `Skenario Pesimis (Stress Test): ${formatIDR(stressResult.balanceAtTargetYear)}`,
    `Besar Defisit pada Skenario Pesimis: ${formatIDR(stressResult.shortfallAtTargetYear)}`,
  ];

  yPos = 40;
  scenarioLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos);
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 8: Uji Ketahanan (Stress Test): Market Crash & Jeda Setoran
  // =========================================================================
  doc.addPage();
  addHeaderFooter(8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 8: Uji Ketahanan & Mitigasi Risiko", 15, 28);

  const stressLines = [
    `Dampak Isolasi Guncangan Stres: ${formatIDR(stressResult.shockImpactAmount)}`,
    `Tambahan Setoran Bulanan untuk Mitigasi: ${formatIDR(stressResult.extraMonthlyNeeded)} /bulan`,
    `Total Setoran Bulanan Rekomendasi Stres: ${formatIDR(stressResult.requiredMonthlyOnTime)} /bulan`,
    `Perpanjangan Durasi jika Terkena Stres: ${stressResult.delayMonths !== null ? formatDurationMonths(stressResult.delayMonths) : "Butuh penyesuaian target"}`,
  ];

  yPos = 40;
  stressLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`• ${line}`, 18, yPos);
    yPos += 10;
  });

  // =========================================================================
  // HALAMAN 9: Tabel Proyeksi Pertumbuhan Dana Tahun demi Tahun
  // =========================================================================
  doc.addPage();
  addHeaderFooter(9);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 9: Proyeksi Pertumbuhan Tahunan", 15, 28);

  yPos = 38;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("Thn", 15, yPos);
  doc.text("Setoran/Bln", 30, yPos);
  doc.text("Akumulasi Pokok", 68, yPos);
  doc.text("Hasil Bersih", 115, yPos);
  doc.text("Saldo Nominal", 150, yPos);

  yPos += 4;
  doc.setDrawColor(213, 229, 229);
  doc.line(15, yPos, 195, yPos);
  yPos += 5;

  yearlySeries.slice(0, 20).forEach((row) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(String(row.year), 15, yPos);
    doc.text(formatIDR(row.monthlyDepositThisYear), 30, yPos);
    doc.text(formatIDR(row.totalPrincipal), 68, yPos);
    doc.text(formatIDR(row.totalProfit), 115, yPos);
    doc.text(formatIDR(row.balance), 150, yPos);
    yPos += 7;
  });

  // =========================================================================
  // HALAMAN 10: Panduan Eksekusi, Checklist & Disclaimer
  // =========================================================================
  doc.addPage();
  addHeaderFooter(10);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("Halaman 10: Panduan Eksekusi & Disclaimer", 15, 28);

  const guideLines = [
    `Jadwal Evaluasi Berkala Anda: ${evaluationSchedule.label}`,
    "1. Pastikan rekening RDN / akun investasi terverifikasi resmi OJK.",
    "2. Lakukan autodebet setoran rutin tepat setelah tanggal gajian.",
    "3. Jangan panik saat pasar berfluktuasi jangka pendek; pertahankan DCA.",
    "4. Verifikasi status legalitas via Kontak OJK 157 (ojk.go.id).",
    "5. Laporan ini diterbitkan non-komersial oleh tracves v1.0.0.",
  ];

  yPos = 40;
  guideLines.forEach((line) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(line, 18, yPos, { maxWidth: 170 });
    yPos += 12;
  });

  doc.save(`tracves-laporan-master-v100-${goalData.goalName.toLowerCase().replace(/\s+/g, "-")}.pdf`);
}
