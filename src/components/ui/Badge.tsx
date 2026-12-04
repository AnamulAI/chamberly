import type { ReactNode } from "react";

type Variant =
  | "brand"
  | "moved"
  | "warn"
  | "success"
  | "info"
  | "error"
  | "neutral";

interface Props {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const VARIANTS: Record<Variant, string> = {
  brand: "bg-brand-50 text-brand-700 border border-brand-200",
  moved: "bg-moved-50 text-moved-700 border border-moved-200",
  warn: "bg-warn-50 text-warn-700 border border-warn-200",
  success: "bg-green-50 text-green-700 border border-green-200",
  info: "bg-blue-50 text-blue-700 border border-blue-200",
  error: "bg-red-50 text-red-700 border border-red-200",
  neutral: "bg-ink-100 text-ink-600 border border-ink-200",
};

export default function Badge({
  variant = "neutral",
  children,
  className = "",
}: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-small font-medium rounded-full px-2.5 py-0.5 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
