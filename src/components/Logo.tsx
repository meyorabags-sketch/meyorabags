import Link from "next/link";

export function Logo({
  inverted = false,
  compact = false,
  href = "/",
  className = "",
}: {
  inverted?: boolean;
  compact?: boolean;
  href?: string;
  className?: string;
}) {
  const strokeMain = inverted ? "#F4F1E9" : "#303A35";
  const accentChampagne = "#A58B62";

  return (
    <Link
      href={href}
      aria-label="Meyora Bags home"
      className={`inline-flex items-center gap-2.5 group ${className}`}
    >
      {/* Bespoke Geometric Handbag Monogram */}
      <svg
        width={compact ? "26" : "30"}
        height={compact ? "26" : "30"}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <path
          d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13"
          stroke={accentChampagne}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <rect
          x="6.5"
          y="13"
          width="23"
          height="17.5"
          rx="1.5"
          stroke={strokeMain}
          strokeWidth="1.6"
        />
        <path
          d="M11.5 24.5V18L18 23L24.5 18V24.5"
          stroke={accentChampagne}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif tracking-[0.14em] uppercase ${
            compact ? "text-base sm:text-lg" : "text-xl lg:text-[23px]"
          } font-normal ${inverted ? "text-ivory" : "text-ink"}`}
        >
          Meyora
        </span>
        {!compact && (
          <span
            className={`text-[9px] uppercase tracking-[0.34em] mt-1 font-medium ${
              inverted ? "text-champagne-soft" : "text-champagne-deep"
            }`}
          >
            Handbag Atelier
          </span>
        )}
      </span>
    </Link>
  );
}
