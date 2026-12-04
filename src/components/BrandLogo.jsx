"use client";

/**
 * BrandLogo — Wordmark tipografi murni "tracves"
 * Palet Nordic Mist + Steel Slate + Seafoam:
 * Cool Graphite (#1F1F23) untuk "trac", Steel (#335C67) untuk "ves",
 * dan titik/aksen geometris Seafoam (#257A61).
 */
export default function BrandLogo({
  size = "md",
  showSublabel = false,
  className = "",
}) {
  const sizeStyles = {
    sm: {
      text: "text-2xl",
      dot: "h-2 w-2",
      bar: "h-0.5 w-7",
      sub: "text-sm",
    },
    md: {
      text: "text-3xl sm:text-[32px]",
      dot: "h-2.5 w-2.5",
      bar: "h-[3px] w-9",
      sub: "text-base",
    },
    lg: {
      text: "text-4xl sm:text-5xl",
      dot: "h-3 w-3",
      bar: "h-1 w-12",
      sub: "text-base",
    },
  };

  const current = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <div className="inline-flex items-baseline gap-1">
        <span
          className={`font-extrabold tracking-tight leading-none ${current.text}`}
          aria-label="tracves"
        >
          <span className="text-[#1F1F23]">trac</span>
          <span className="text-[#335C67]">ves</span>
        </span>
        <span
          aria-hidden="true"
          className={`inline-block rounded-full bg-[#257A61] ${current.dot}`}
        />
      </div>

      {/* Garis aksen tipografi Cool Graphite, Steel & Seafoam */}
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
        <span className="h-[3px] w-8 rounded-full bg-[#1F1F23]" />
        <span className={`${current.bar} rounded-full bg-[#335C67]`} />
        <span className="h-[3px] w-2.5 rounded-full bg-[#257A61]" />
      </div>

      {showSublabel && (
        <span
          className={`mt-1.5 font-semibold tracking-wide text-zinc-700 ${current.sub}`}
        >
          Perencana Investasi Pintar
        </span>
      )}
    </div>
  );
}
