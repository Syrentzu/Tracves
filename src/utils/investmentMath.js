/**
 * Utilitas perhitungan finansial untuk Perencana Investasi Pintar tracves v0.5.4.
 * Mendukung Annual Step-Up DCA, Analisis Arus Kas, 3 Skenario (Optimis/Normal/Pesimis),
 * Market Crash Shock, Contribution Pause, dan Nilai Daya Beli Riil.
 */

export function toSafeNumber(value, fallback = 0, min = -Infinity, max = Infinity) {
  const safeFallback =
    typeof fallback === "number" && Number.isFinite(fallback)
      ? Math.min(max, Math.max(min, fallback))
      : Math.min(max, Math.max(min, 0));

  if (
    value === "" ||
    value === null ||
    value === undefined ||
    typeof value === "boolean"
  ) {
    return safeFallback;
  }

  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return safeFallback;
  return Math.min(max, Math.max(min, num));
}

export function formatIDR(amount) {
  const safe = toSafeNumber(amount, 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(safe));
}

export function formatIDRCompact(amount) {
  const safe = toSafeNumber(amount, 0);
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";

  if (abs >= 1_000_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000_000).toFixed(1).replace(".", ",")} T`;
  }
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${Math.round(abs / 1_000)} rb`;
  }
  return `${sign}Rp${Math.round(abs)}`;
}

export function formatPercent(value, decimals = 2) {
  const safe = toSafeNumber(value, 0);
  return `${safe.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatDurationMonths(totalMonths) {
  const safeMonths = Math.max(0, Math.round(toSafeNumber(totalMonths, 0)));
  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  if (years === 0) return `${months} bulan`;
  if (months === 0) return `${years} tahun`;
  return `${years} tahun ${months} bulan`;
}

/**
 * Menghitung Target Dana Masa Depan setelah disesuaikan inflasi:
 * FV = PV * (1 + inflasi)^tahun
 */
export function calculateFutureValueInflation(presentValue, annualInflationPct, years) {
  const pv = toSafeNumber(presentValue, 0, 0);
  const inf = toSafeNumber(annualInflationPct, 0, 0, 100) / 100;
  const n = Math.round(toSafeNumber(years, 1, 1, 40));

  const fv = pv * Math.pow(1 + inf, n);
  return Number.isFinite(fv) ? fv : pv;
}

/**
 * Menghitung Return Bersih Tahunan setelah dipotong pajak dan estimasi biaya.
 */
export function calculateNetReturn(instrument) {
  if (!instrument) {
    return {
      grossReturnPct: 0,
      taxDragPct: 0,
      feeRatePct: 0,
      netReturnPct: 0,
    };
  }

  const gross = toSafeNumber(instrument.grossReturnPct, 0, 0, 100);
  const taxRate = toSafeNumber(instrument.taxRatePct, 0, 0, 100);
  const feeRate = toSafeNumber(instrument.feeRatePct, 0, 0, 100);

  const taxDragPct =
    instrument.taxType === "on_transaction"
      ? taxRate
      : gross * (taxRate / 100);

  const netReturnPct = gross - taxDragPct - feeRate;

  return {
    grossReturnPct: gross,
    taxDragPct: Number.isFinite(taxDragPct) ? taxDragPct : 0,
    feeRatePct: feeRate,
    netReturnPct: Number.isFinite(netReturnPct) ? netReturnPct : 0,
  };
}

/**
 * Return Riil Tahunan = Return Bersih - Inflasi
 */
export function calculateRealReturn(netReturnPct, inflationPct) {
  const net = toSafeNumber(netReturnPct, 0);
  const inf = toSafeNumber(inflationPct, 0);
  return net - inf;
}

/**
 * Konversi return tahunan efektif ke return bulanan ekuivalen:
 * (1 + r_annual)^(1/12) - 1
 */
export function getMonthlyRate(annualReturnPct) {
  const annual = Math.max(-0.95, toSafeNumber(annualReturnPct, 0) / 100);
  if (Math.abs(annual) < 1e-10) return 0;
  return Math.pow(1 + annual, 1 / 12) - 1;
}

/**
 * Menghitung kebutuhan setoran rutin bulanan awal (Tahun ke-1) dengan dukungan
 * Annual Step-Up DCA (kenaikan setoran otomatis 0%, 5%, 10%, 15% tiap tahun).
 */
export function calculateInvestmentPlan({
  targetFV,
  initialCapital,
  annualNetReturnPct,
  years,
  annualStepUpPct = 0,
  annualInflationPct = 4,
}) {
  const safeTargetFV = toSafeNumber(targetFV, 0, 0);
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const safeStepUp = toSafeNumber(annualStepUpPct, 0, 0, 50) / 100;
  const safeInf = toSafeNumber(annualInflationPct, 0, 0, 100) / 100;
  const months = Math.max(12, safeYears * 12);
  const monthlyRate = getMonthlyRate(annualNetReturnPct);

  const fvInitial = safeInitial * Math.pow(1 + monthlyRate, months);
  const remainingTarget = safeTargetFV - fvInitial;

  // Hitung faktor akumulasi untuk Rp 1 setoran awal/bln dengan step-up tahunan
  let unitBalance = 0;
  let unitPrincipal = 0;
  for (let m = 1; m <= months; m++) {
    const yearIdx = Math.floor((m - 1) / 12);
    const factor = Math.pow(1 + safeStepUp, yearIdx);
    unitBalance = unitBalance * (1 + monthlyRate) + factor;
    unitPrincipal += factor;
  }

  let monthlyContribution = 0;
  let isCoveredByInitial = false;

  if (remainingTarget <= 0) {
    monthlyContribution = 0;
    isCoveredByInitial = true;
  } else if (Number.isFinite(unitBalance) && unitBalance > 0) {
    monthlyContribution = remainingTarget / unitBalance;
  } else {
    monthlyContribution = remainingTarget / months;
  }

  const safeMonthly = Number.isFinite(monthlyContribution)
    ? Math.max(0, monthlyContribution)
    : 0;

  const finalYearMonthlyContribution =
    safeMonthly * Math.pow(1 + safeStepUp, Math.max(0, safeYears - 1));
  const totalMonthlyDeposits = safeMonthly * unitPrincipal;
  const totalPrincipal = safeInitial + totalMonthlyDeposits;
  const projectedFinalBalance = fvInitial + safeMonthly * unitBalance;
  const estimatedNetProfit = projectedFinalBalance - totalPrincipal;
  const realFinalBalance =
    projectedFinalBalance / Math.pow(1 + safeInf, safeYears);

  return {
    months,
    monthlyRate,
    annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
    fvInitial,
    monthlyContribution: safeMonthly,
    finalYearMonthlyContribution,
    isCoveredByInitial,
    totalMonthlyDeposits,
    totalPrincipal,
    projectedFinalBalance: Number.isFinite(projectedFinalBalance)
      ? projectedFinalBalance
      : totalPrincipal,
    realFinalBalance: Number.isFinite(realFinalBalance)
      ? realFinalBalance
      : totalPrincipal,
    estimatedNetProfit: Number.isFinite(estimatedNetProfit)
      ? estimatedNetProfit
      : 0,
  };
}

/**
 * Menghitung bulan ke berapa shock market crash & pause setoran diterapkan.
 */
function resolveShockIndices(years, crashTiming = "year2", pauseMonths = 0) {
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const totalMonths = safeYears * 12;

  let crashMonth = null;
  if (crashTiming === "midpoint") {
    crashMonth = Math.max(6, Math.round(totalMonths / 2));
  } else {
    // year2 default: bulan ke-24 jika horizon >= 2 tahun, else bulan ke-12
    crashMonth = totalMonths >= 24 ? 24 : 12;
  }

  // Pause dimulai pada bulan ke-13 (awal tahun ke-2) atau bulan ke-7 jika jangka 1 tahun
  const safePause = Math.round(toSafeNumber(pauseMonths, 0, 0, 36));
  const pauseStartMonth = totalMonths >= 24 ? 13 : 4;
  const pauseEndMonth =
    safePause > 0
      ? Math.min(totalMonths, pauseStartMonth + safePause - 1)
      : -1;

  return { crashMonth, pauseStartMonth, pauseEndMonth };
}

/**
 * Membuat proyeksi pertumbuhan saldo dari tahun 0 hingga tahun target,
 * mendukung Annual Step-Up DCA, Market Crash Shock, Contribution Pause, dan Nilai Riil.
 */
export function generateYearlyProjection({
  initialCapital,
  monthlyContribution,
  annualNetReturnPct,
  annualInflationPct = 4,
  annualStepUpPct = 0,
  years,
  marketCrashPct = 0,
  crashTiming = "year2",
  pauseMonths = 0,
}) {
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeMonthly = toSafeNumber(monthlyContribution, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const safeInf = toSafeNumber(annualInflationPct, 0, 0, 100) / 100;
  const safeStepUp = toSafeNumber(annualStepUpPct, 0, 0, 50) / 100;
  const safeCrashPct = toSafeNumber(marketCrashPct, 0, -80, 0);
  const monthlyRate = getMonthlyRate(annualNetReturnPct);

  const { crashMonth, pauseStartMonth, pauseEndMonth } = resolveShockIndices(
    safeYears,
    crashTiming,
    pauseMonths
  );

  const series = [
    {
      year: 0,
      monthlyDepositThisYear: safeMonthly,
      yearlyContribution: 0,
      yearlyInterest: 0,
      balance: safeInitial,
      realBalance: safeInitial,
      totalPrincipal: safeInitial,
      totalProfit: 0,
    },
  ];

  let balance = safeInitial;
  let principal = safeInitial;

  for (let y = 1; y <= safeYears; y++) {
    const startBalance = balance;
    const depositThisYear = safeMonthly * Math.pow(1 + safeStepUp, y - 1);
    let yearlyContribution = 0;

    for (let mInYear = 1; mInYear <= 12; mInYear++) {
      const globalMonth = (y - 1) * 12 + mInYear;
      const isPaused =
        pauseEndMonth >= pauseStartMonth &&
        globalMonth >= pauseStartMonth &&
        globalMonth <= pauseEndMonth;
      const actualDeposit = isPaused ? 0 : depositThisYear;

      balance = balance * (1 + monthlyRate) + actualDeposit;
      principal += actualDeposit;
      yearlyContribution += actualDeposit;

      if (safeCrashPct < 0 && globalMonth === crashMonth) {
        balance = Math.max(0, balance * (1 + safeCrashPct / 100));
      }
    }

    const yearlyInterest = balance - startBalance - yearlyContribution;
    const realBalance = balance / Math.pow(1 + safeInf, y);

    series.push({
      year: y,
      monthlyDepositThisYear: depositThisYear,
      yearlyContribution,
      yearlyInterest: Number.isFinite(yearlyInterest) ? yearlyInterest : 0,
      balance: Number.isFinite(balance) ? balance : principal,
      realBalance: Number.isFinite(realBalance) ? realBalance : principal,
      totalPrincipal: principal,
      totalProfit: Number.isFinite(balance) ? balance - principal : 0,
    });
  }

  return series;
}

/**
 * Menghitung saldo akhir pada target bulan tertentu di bawah simulasi lengkap (step-up, crash, pause).
 */
function simulateFinalBalanceWithShocks({
  initialCapital,
  baseMonthlyContribution,
  annualNetReturnPct,
  annualStepUpPct,
  years,
  marketCrashPct,
  crashTiming,
  pauseMonths,
}) {
  const series = generateYearlyProjection({
    initialCapital,
    monthlyContribution: baseMonthlyContribution,
    annualNetReturnPct,
    annualStepUpPct,
    years,
    marketCrashPct,
    crashTiming,
    pauseMonths,
  });
  return series[series.length - 1]?.balance || 0;
}

/**
 * Analisis kapasitas arus kas bulanan (Saving Ratio & Rasio Dana Darurat).
 */
export function analyzeCashFlowCapacity({
  monthlyIncome,
  monthlyExpense,
  currentEmergencyFund,
  requiredMonthlyContribution,
}) {
  const income = toSafeNumber(monthlyIncome, 0, 0);
  const expense = toSafeNumber(monthlyExpense, 0, 0);
  const emergencyFund = toSafeNumber(currentEmergencyFund, 0, 0);
  const required = toSafeNumber(requiredMonthlyContribution, 0, 0);

  const monthlySurplus = Math.max(0, income - expense);
  const savingRatioPct = income > 0 ? (required / income) * 100 : 0;
  const surplusRatioPct = income > 0 ? (monthlySurplus / income) * 100 : 0;
  const emergencyMonthsCovered = expense > 0 ? emergencyFund / expense : 0;

  let status = "ideal";
  let statusLabel = "Sehat & Terjangkau";
  let warningMessage = "";

  if (income <= 0) {
    status = "unconfigured";
    statusLabel = "Isi penghasilan untuk analisis arus kas";
  } else if (required > monthlySurplus && monthlySurplus >= 0) {
    status = "danger";
    statusLabel = "Melebihi Surplus Arus Kas Bulanan";
    warningMessage = `Kebutuhan setoran (${formatIDR(
      required
    )}) melebihi sisa surplus bulanan Anda (${formatIDR(
      monthlySurplus
    )}). Pertimbangkan memperpanjang jangka waktu atau mengaktifkan Step-Up DCA.`;
  } else if (savingRatioPct > 40) {
    status = "danger";
    statusLabel = "Beban Setoran Tinggi (>40% Penghasilan)";
    warningMessage = `Rasio setoran mencapai ${formatPercent(
      savingRatioPct,
      1
    )} dari penghasilan bersih (di atas ambang nyaman 30%–40%). Pastikan kebutuhan pokok dan cicilan tetap aman.`;
  } else if (savingRatioPct > 30) {
    status = "warning";
    statusLabel = "Mendekati Batas Ideal (30%–40% Penghasilan)";
    warningMessage = `Rasio setoran berada di ${formatPercent(
      savingRatioPct,
      1
    )} penghasilan. Masih feasible jika tanggungan tetap terkendali.`;
  }

  return {
    monthlyIncome: income,
    monthlyExpense: expense,
    monthlySurplus,
    currentEmergencyFund: emergencyFund,
    savingRatioPct,
    surplusRatioPct,
    emergencyMonthsCovered,
    status,
    statusLabel,
    warningMessage,
  };
}

/**
 * Simulasi Multi-Skenario (Optimis +2% vs Normal Baseline vs Pesimis Stress Test)
 * termasuk Market Crash Shock (-15% / -30%) & Jeda Setoran (3 / 6 / 12 bulan).
 */
export function simulateStressTest({
  presentValue,
  initialCapital,
  baseInflationPct,
  baseNetReturnPct,
  years,
  normalMonthlyContribution,
  annualStepUpPct = 0,
  returnDeltaPct = -2,
  inflationDeltaPct = 1.5,
  marketCrashPct = 0,
  crashTiming = "year2",
  pauseMonths = 0,
}) {
  const safePV = toSafeNumber(presentValue, 0, 0);
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const safeStepUp = toSafeNumber(annualStepUpPct, 0, 0, 50) / 100;
  const safeNormalMonthly = toSafeNumber(normalMonthlyContribution, 0, 0);
  const safeCrashPct = toSafeNumber(marketCrashPct, 0, -80, 0);
  const safePauseMonths = Math.round(toSafeNumber(pauseMonths, 0, 0, 36));
  const targetMonths = safeYears * 12;

  const baseInf = toSafeNumber(baseInflationPct, 0, 0, 100);
  const baseNet = toSafeNumber(baseNetReturnPct, 0, -50, 100);

  // 1. Skenario Optimis (+2% return di atas baseline, tanpa crash/pause)
  const optimisticNetReturnPct = baseNet + 2;
  const optimisticSeries = generateYearlyProjection({
    initialCapital: safeInitial,
    monthlyContribution: safeNormalMonthly,
    annualNetReturnPct: optimisticNetReturnPct,
    annualInflationPct: baseInf,
    annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
    years: safeYears,
  });
  const optimisticFinalBalance =
    optimisticSeries[optimisticSeries.length - 1]?.balance || 0;

  // 2. Skenario Pesimis (Stress Test Lanjutan)
  const stressedNetReturnPct = Math.max(
    -20,
    baseNet + toSafeNumber(returnDeltaPct, 0)
  );
  const stressedInflationPct = Math.max(
    0,
    baseInf + toSafeNumber(inflationDeltaPct, 0)
  );

  const stressedTargetFV = calculateFutureValueInflation(
    safePV,
    stressedInflationPct,
    safeYears
  );

  const stressedMonthlyRate = getMonthlyRate(stressedNetReturnPct);
  const { crashMonth, pauseStartMonth, pauseEndMonth } = resolveShockIndices(
    safeYears,
    crashTiming,
    safePauseMonths
  );

  // Simulasi bulan demi bulan (maks 100 tahun = 1200 bulan)
  const MAX_MONTHS = 1200;
  let balance = safeInitial;
  let reachedMonths = null;

  if (balance >= stressedTargetFV) {
    reachedMonths = 0;
  } else {
    for (let m = 1; m <= MAX_MONTHS; m++) {
      const yearIdx = Math.floor((m - 1) / 12);
      const depositThisMonth =
        safeNormalMonthly * Math.pow(1 + safeStepUp, yearIdx);
      const isPaused =
        pauseEndMonth >= pauseStartMonth &&
        m >= pauseStartMonth &&
        m <= pauseEndMonth;
      const actualDeposit = isPaused ? 0 : depositThisMonth;

      balance = balance * (1 + stressedMonthlyRate) + actualDeposit;

      if (safeCrashPct < 0 && m === crashMonth) {
        balance = Math.max(0, balance * (1 + safeCrashPct / 100));
      }

      if (balance >= stressedTargetFV) {
        reachedMonths = m;
        break;
      }
    }
  }

  const isUnreachableWithinCap = reachedMonths === null;
  const delayMonths = isUnreachableWithinCap ? null : reachedMonths - targetMonths;

  const yearlySeries = generateYearlyProjection({
    initialCapital: safeInitial,
    monthlyContribution: safeNormalMonthly,
    annualNetReturnPct: stressedNetReturnPct,
    annualInflationPct: stressedInflationPct,
    annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
    years: safeYears,
    marketCrashPct: safeCrashPct,
    crashTiming,
    pauseMonths: safePauseMonths,
  });

  const balanceAtTargetYear =
    yearlySeries[yearlySeries.length - 1]?.balance || 0;
  const shortfallAtTargetYear = Math.max(0, stressedTargetFV - balanceAtTargetYear);

  // Binary search presisi untuk mencari setoran bulanan awal agar tetap tercapai tepat waktu
  let requiredMonthlyOnTime = safeNormalMonthly;
  if (balanceAtTargetYear < stressedTargetFV) {
    let low = safeNormalMonthly;
    let high = Math.max(safeNormalMonthly * 4, stressedTargetFV / Math.max(1, targetMonths) * 3, 1_000_000);
    // Pastikan batas atas cukup besar
    for (let expand = 0; expand < 12; expand++) {
      const testBal = simulateFinalBalanceWithShocks({
        initialCapital: safeInitial,
        baseMonthlyContribution: high,
        annualNetReturnPct: stressedNetReturnPct,
        annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
        years: safeYears,
        marketCrashPct: safeCrashPct,
        crashTiming,
        pauseMonths: safePauseMonths,
      });
      if (testBal >= stressedTargetFV) break;
      high *= 2;
    }

    for (let iter = 0; iter < 42; iter++) {
      const mid = (low + high) / 2;
      const midBal = simulateFinalBalanceWithShocks({
        initialCapital: safeInitial,
        baseMonthlyContribution: mid,
        annualNetReturnPct: stressedNetReturnPct,
        annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
        years: safeYears,
        marketCrashPct: safeCrashPct,
        crashTiming,
        pauseMonths: safePauseMonths,
      });
      if (midBal >= stressedTargetFV) {
        high = mid;
      } else {
        low = mid;
      }
    }
    requiredMonthlyOnTime = high;
  }

  const extraMonthlyNeeded = Math.max(
    0,
    requiredMonthlyOnTime - safeNormalMonthly
  );

  // Hitung dampak isolasi dari masing-masing shock untuk perbandingan di Menu 3 & PDF Halaman 8
  const noShockSeries = generateYearlyProjection({
    initialCapital: safeInitial,
    monthlyContribution: safeNormalMonthly,
    annualNetReturnPct: stressedNetReturnPct,
    annualInflationPct: stressedInflationPct,
    annualStepUpPct: toSafeNumber(annualStepUpPct, 0, 0, 50),
    years: safeYears,
  });
  const balanceWithoutShocks =
    noShockSeries[noShockSeries.length - 1]?.balance || 0;
  const shockImpactAmount = Math.max(
    0,
    balanceWithoutShocks - balanceAtTargetYear
  );

  return {
    optimisticNetReturnPct,
    optimisticFinalBalance,
    optimisticSeries,
    stressedNetReturnPct,
    stressedInflationPct,
    stressedTargetFV,
    targetMonths,
    reachedMonths,
    isUnreachableWithinCap,
    delayMonths,
    balanceAtTargetYear: Number.isFinite(balanceAtTargetYear)
      ? balanceAtTargetYear
      : 0,
    shortfallAtTargetYear: Number.isFinite(shortfallAtTargetYear)
      ? shortfallAtTargetYear
      : 0,
    balanceWithoutShocks,
    shockImpactAmount,
    requiredMonthlyOnTime,
    extraMonthlyNeeded,
    yearlySeries,
    crashMonth,
    pauseStartMonth,
    pauseEndMonth,
  };
}
