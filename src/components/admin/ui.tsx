"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-[#111111]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#666666] max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function Card({
  title,
  action,
  children,
  className = "",
  padded = true,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={`bg-white border border-[#E4E4E7] rounded-lg ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EFEFF1]">
          <h2 className="text-sm font-semibold text-[#111111]">{title}</h2>
          {action}
        </div>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="bg-white border border-[#E4E4E7] rounded-lg p-4">
      <p className="text-xs font-medium text-[#666666]">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-[#111111] tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-[#888888]">{hint}</p>}
    </div>
  );
}

type Tone = "neutral" | "dark" | "green" | "amber" | "red" | "blue";

const TONES: Record<Tone, string> = {
  neutral: "bg-[#F4F4F5] text-[#3F3F46] border-[#E4E4E7]",
  dark: "bg-[#111111] text-white border-[#111111]",
  green: "bg-[#EAF6EC] text-[#1B5E20] border-[#BFE0C4]",
  amber: "bg-[#FFF6DD] text-[#7A5600] border-[#F0DB9C]",
  red: "bg-[#FDECEA] text-[#9F1D14] border-[#F3C4BF]",
  blue: "bg-[#E8F1FD] text-[#124A9C] border-[#BCD4F6]",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold border rounded-full whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 font-semibold rounded-md transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap";
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm" };
  const variants = {
    primary: "bg-[#111111] text-white hover:bg-black",
    outline: "border border-[#D4D4D8] bg-white text-[#111111] hover:bg-[#F4F4F5]",
    ghost: "text-[#3F3F46] hover:bg-[#F4F4F5]",
    danger: "border border-[#F3C4BF] bg-white text-[#9F1D14] hover:bg-[#FDECEA]",
  };
  return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest} />;
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold text-[#3F3F46] mb-1.5">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-[11px] text-[#888888]">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full h-10 px-3 bg-white border border-[#D4D4D8] rounded-md text-sm text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]";

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-[#111111]">{label}</p>
        {description && <p className="mt-0.5 text-xs text-[#666666] max-w-md">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${
          checked ? "bg-[#111111]" : "bg-[#D4D4D8]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside
        role="dialog"
        aria-label={title}
        className={`absolute inset-y-0 right-0 w-full ${width} bg-white shadow-2xl flex flex-col`}
      >
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#E4E4E7] shrink-0">
          <h2 className="text-base font-semibold text-[#111111]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[#F4F4F5]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-[#E4E4E7] bg-[#FAFAFA] shrink-0">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

/** Re-renders every `ms` so countdowns stay live. */
export function useNow(ms = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-[#888888]">{children}</p>;
}

export const tableHead =
  "px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-[#71717A] bg-[#FAFAFA] border-b border-[#E4E4E7] whitespace-nowrap";
export const tableCell = "px-4 py-3 text-sm text-[#111111] border-b border-[#F0F0F2] align-middle";
