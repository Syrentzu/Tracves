"use client";

/**
 * BrandLogo — Wordmark tipografi murni "tracves"
 * Palet Deep Aqua + Soft Glacier + Warm Coral:
 * Dark Slate (#1E293B) untuk "trac", Deep Aqua (#0D7377) untuk "ves",
 * dan titik/aksen geometris Soft Coral (#E06D53).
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
          <span className="text-[#1E293B]">trac</span>
          <span className="text-[#0D7377]">ves</span>
        </span>
        <span
          aria-hidden="true"
          className={`inline-block rounded-full bg-[#E06D53] ${current.dot}`}
        />
      </div>

      {/* Garis aksen tipografi Dark Slate, Deep Aqua & Soft Coral */}
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
        <span className={`h-[3px] ${current.barLeft} rounded-full bg-[#1E293B]`} />
        <span className={`h-[3px] ${current.barMid} rounded-full bg-[#0D7377]`} />
        <span className="h-[3px] w-2.5 rounded-full bg-[#E06D53]" />
      </div>

      {showSublabel && (
        <span
          className={`mt-1.5 font-semibold tracking-wide text-[#475569] ${current.sub}`}
        >
          Perencana Investasi Pintar
        </span>
      )}
    </div>
  );
}
