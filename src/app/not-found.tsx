import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-20 text-center bg-ivory">
      <div className="max-w-md space-y-4">
        <p className="eyebrow">Error 404</p>
        <h1 className="h-display text-4xl sm:text-5xl text-ink">
          This page took a <em>wrong turn</em>
        </h1>
        <p className="text-sm text-ink-soft leading-relaxed">
          The handbag or collection you are looking for may have moved or sold out.
        </p>
        <div className="pt-3 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Back Home
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Shop All Bags
          </Link>
        </div>
      </div>
    </div>
  );
}
