"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvestment } from "@/context/InvestmentContext";

export default function CalculatorRedirectView() {
  const router = useRouter();
  const { isHydrated, getNextRequiredStep } = useInvestment();

  useEffect(() => {
    if (!isHydrated) return;
    const nextStep = getNextRequiredStep();
    router.replace(nextStep.path);
  }, [isHydrated, getNextRequiredStep, router]);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-stone-100 p-8 text-center space-y-4">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-700" />
      <h1 className="text-xl font-extrabold text-stone-800">
        Mengarahkan ke Langkah Kalkulator...
      </h1>
      <p className="text-base text-stone-600">
        Sedang membuka tahapan rencana investasi Anda berikutnya.
      </p>
      <Link
        href="/kalkulator/tujuan"
        className="inline-flex items-center justify-center rounded-xl bg-amber-700 px-5 py-3 text-base font-bold text-white transition hover:bg-amber-800"
      >
        Lanjut ke Langkah 1 (Tujuan Investasi)
      </Link>
    </div>
  );
}
