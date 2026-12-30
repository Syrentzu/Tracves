"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvestment } from "@/context/InvestmentContext";

export default function CalculatorRedirectView({
  targetPath = "/planner/tujuan",
  title = "Membuka Menu Planner Terhubung...",
  ctaLabel = "Buka Menu 1 (Tujuan & Arus Kas)",
}) {
  const router = useRouter();
  const { isHydrated } = useInvestment();

  useEffect(() => {
    if (!isHydrated) return;
    router.replace(targetPath);
  }, [isHydrated, router, targetPath]);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-[#D5E5E5] bg-white p-6 sm:p-8 text-center shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#D5E5E5] border-t-[#0D7377]" />
      <h1 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
        {title}
      </h1>
      <p className="text-[15px] sm:text-base text-[#475569]">
        Anda dapat mengakses ke-5 menu secara bebas dan melihat sinkronisasi otomatis.
      </p>
      <Link
        href={targetPath}
        className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-[#0D7377] px-5 py-3 text-[15px] sm:text-base font-bold text-white transition hover:bg-[#095255]"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
