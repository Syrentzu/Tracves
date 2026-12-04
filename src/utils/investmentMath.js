/**
 * Utilitas perhitungan finansial untuk Perencana Investasi Pintar.
 * Seluruh fungsi menjaga validitas numerik agar tidak menghasilkan NaN atau Infinity.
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
 * Menghitung kebutuhan setoran rutin bulanan menggunakan rumus Future Value of Annuity
 * dengan memperhitungkan pertumbuhan modal awal.
 */
export function calculateInvestmentPlan({
  targetFV,
  initialCapital,
  annualNetReturnPct,
  years,
}) {
  const safeTargetFV = toSafeNumber(targetFV, 0, 0);
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const months = Math.max(12, safeYears * 12);
  const monthlyRate = getMonthlyRate(annualNetReturnPct);

  const fvInitial = safeInitial * Math.pow(1 + monthlyRate, months);
  const remainingTarget = safeTargetFV - fvInitial;

  let monthlyContribution = 0;
  let isCoveredByInitial = false;

  if (remainingTarget <= 0) {
    monthlyContribution = 0;
    isCoveredByInitial = true;
  } else if (Math.abs(monthlyRate) < 1e-10) {
    monthlyContribution = remainingTarget / months;
  } else {
    const annuityFactor = (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    monthlyContribution =
      Number.isFinite(annuityFactor) && annuityFactor > 0
        ? remainingTarget / annuityFactor
        : remainingTarget / months;
  }

  const safeMonthly = Number.isFinite(monthlyContribution)
    ? Math.max(0, monthlyContribution)
    : 0;

  const totalMonthlyDeposits = safeMonthly * months;
  const totalPrincipal = safeInitial + totalMonthlyDeposits;

  const fvAnnuity =
    Math.abs(monthlyRate) < 1e-10
      ? totalMonthlyDeposits
      : safeMonthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

  const projectedFinalBalance = fvInitial + fvAnnuity;
  const estimatedNetProfit = projectedFinalBalance - totalPrincipal;

  return {
    months,
    monthlyRate,
    fvInitial,
    monthlyContribution: safeMonthly,
    isCoveredByInitial,
    totalMonthlyDeposits,
    totalPrincipal,
    projectedFinalBalance,
    estimatedNetProfit: Number.isFinite(estimatedNetProfit) ? estimatedNetProfit : 0,
  };
}

/**
 * Membuat proyeksi pertumbuhan saldo dari tahun 0 hingga tahun target.
 */
export function generateYearlyProjection({
  initialCapital,
  monthlyContribution,
  annualNetReturnPct,
  years,
}) {
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeMonthly = toSafeNumber(monthlyContribution, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const monthlyRate = getMonthlyRate(annualNetReturnPct);

  const series = [
    {
      year: 0,
      balance: safeInitial,
      totalPrincipal: safeInitial,
      totalProfit: 0,
    },
  ];

  let balance = safeInitial;
  let principal = safeInitial;

  for (let y = 1; y <= safeYears; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = balance * (1 + monthlyRate) + safeMonthly;
      principal += safeMonthly;
    }
    series.push({
      year: y,
      balance: Number.isFinite(balance) ? balance : principal,
      totalPrincipal: principal,
      totalProfit: Number.isFinite(balance) ? balance - principal : 0,
    });
  }

  return series;
}

/**
 * Simulasi Skenario Pesimis (Stress Test Interaktif):
 * Menguji dampak penurunan Return Bersih dan kenaikan Inflasi terhadap waktu pencapaian target
 * dengan nominal setoran bulanan yang sama, sekaligus menghitung saran tambahan setoran.
 */
export function simulateStressTest({
  presentValue,
  initialCapital,
  baseInflationPct,
  baseNetReturnPct,
  years,
  normalMonthlyContribution,
  returnDeltaPct = -2,
  inflationDeltaPct = 1.5,
}) {
  const safePV = toSafeNumber(presentValue, 0, 0);
  const safeInitial = toSafeNumber(initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(years, 1, 1, 40));
  const targetMonths = safeYears * 12;

  const stressedNetReturnPct = Math.max(
    -20,
    toSafeNumber(baseNetReturnPct, 0) + toSafeNumber(returnDeltaPct, 0)
  );
  const stressedInflationPct = Math.max(
    0,
    toSafeNumber(baseInflationPct, 0) + toSafeNumber(inflationDeltaPct, 0)
  );

  const stressedTargetFV = calculateFutureValueInflation(
    safePV,
    stressedInflationPct,
    safeYears
  );

  const stressedMonthlyRate = getMonthlyRate(stressedNetReturnPct);
  const safeNormalMonthly = toSafeNumber(normalMonthlyContribution, 0, 0);

  // Simulasi bulan demi bulan (maks 100 tahun = 1200 bulan) untuk akurasi penuh
  const MAX_MONTHS = 1200;
  let balance = safeInitial;
  let reachedMonths = null;

  if (balance >= stressedTargetFV) {
    reachedMonths = 0;
  } else {
    for (let m = 1; m <= MAX_MONTHS; m++) {
      balance = balance * (1 + stressedMonthlyRate) + safeNormalMonthly;
      if (balance >= stressedTargetFV) {
        reachedMonths = m;
        break;
      }
    }
  }

  const isUnreachableWithinCap = reachedMonths === null;
  const delayMonths = isUnreachableWithinCap ? null : reachedMonths - targetMonths;

  // Saldo pada tahun target jika tetap setor nominal normal
  let balanceAtTargetYear = safeInitial;
  for (let m = 1; m <= targetMonths; m++) {
    balanceAtTargetYear =
      balanceAtTargetYear * (1 + stressedMonthlyRate) + safeNormalMonthly;
  }
  const shortfallAtTargetYear = Math.max(0, stressedTargetFV - balanceAtTargetYear);

  // Hitung kebutuhan setoran bulanan baru agar tetap tepat waktu dalam jangka waktu awal
  const stressOnTimePlan = calculateInvestmentPlan({
    targetFV: stressedTargetFV,
    initialCapital: safeInitial,
    annualNetReturnPct: stressedNetReturnPct,
    years: safeYears,
  });

  const extraMonthlyNeeded = Math.max(
    0,
    stressOnTimePlan.monthlyContribution - safeNormalMonthly
  );

  const yearlySeries = generateYearlyProjection({
    initialCapital: safeInitial,
    monthlyContribution: safeNormalMonthly,
    annualNetReturnPct: stressedNetReturnPct,
    years: safeYears,
  });

  return {
    stressedNetReturnPct,
    stressedInflationPct,
    stressedTargetFV,
    targetMonths,
    reachedMonths,
    isUnreachableWithinCap,
    delayMonths,
    balanceAtTargetYear: Number.isFinite(balanceAtTargetYear) ? balanceAtTargetYear : 0,
    shortfallAtTargetYear: Number.isFinite(shortfallAtTargetYear)
      ? shortfallAtTargetYear
      : 0,
    requiredMonthlyOnTime: stressOnTimePlan.monthlyContribution,
    extraMonthlyNeeded,
    yearlySeries,
  };
}
