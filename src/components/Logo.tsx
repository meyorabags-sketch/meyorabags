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
  return (
    <Link
      href={href}
      aria-label="Meyora Bags home"
      className={`inline-flex items-center group ${className}`}
    >
      <span
        className={`font-[family-name:var(--font-montserrat)] uppercase font-medium whitespace-nowrap ${
          compact
            ? "text-[16px] tracking-[0.04em]"
            : "text-[17px] sm:text-[23px] tracking-[0.04em]"
        } ${inverted ? "text-white" : "text-black"}`}
      >
        MEYORA BAGS
      </span>
    </Link>
  );
}
