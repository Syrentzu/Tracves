"use client";

/**
 * BrandLogo — Wordmark tipografi murni "tracves"
 * Palet Soft Alabaster + Deep Forest Emerald + Warm Amber:
 * Deep Obsidian (#18181B) untuk "trac", Deep Forest Emerald (#1B4332) untuk "ves",
 * dan titik/aksen geometris Warm Amber (#D97706).
 */
export default function BrandLogo({
  size = "md",
  showSublabel = false,
  className = "",
}) {
  const sizeStyles = {
    sm: {
      text: "text-xl sm:text-2xl",
      dot: "h-2 w-2",
      barLeft: "w-6",
      barMid: "w-6",
      sub: "text-sm",
    },
    md: {
      text: "text-2xl sm:text-[32px]",
      dot: "h-2 w-2 sm:h-2.5 sm:w-2.5",
      barLeft: "w-7",
      barMid: "w-8",
      sub: "text-[15px] sm:text-base",
    },
    lg: {
      text: "text-3xl sm:text-5xl",
      dot: "h-2.5 w-2.5 sm:h-3 sm:w-3",
      barLeft: "w-8",
      barMid: "w-11",
      sub: "text-[15px] sm:text-base",
    },
  };

  const current = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`inline-flex flex-col select-none max-w-full ${className}`}>
      <div className="inline-flex items-baseline gap-1">
        <span
          className={`font-extrabold tracking-tight leading-none ${current.text}`}
          aria-label="tracves"
        >
          <span className="text-[#18181B]">trac</span>
          <span className="text-[#1B4332]">ves</span>
        </span>
        <span
          aria-hidden="true"
          className={`inline-block rounded-full bg-[#D97706] ${current.dot}`}
        />
      </div>

      {/* Garis aksen tipografi Deep Obsidian, Deep Forest Emerald & Warm Amber */}
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
        <span className={`h-[3px] ${current.barLeft} rounded-full bg-[#18181B]`} />
        <span className={`h-[3px] ${current.barMid} rounded-full bg-[#1B4332]`} />
        <span className="h-[3px] w-2.5 rounded-full bg-[#D97706]" />
      </div>

      {showSublabel && (
        <span
          className={`mt-1.5 font-semibold tracking-wide text-zinc-600 ${current.sub}`}
        >
          Perencana Investasi Pintar
        </span>
      )}
    </div>
  );
}
