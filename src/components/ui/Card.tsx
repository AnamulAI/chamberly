import type { HTMLAttributes, ReactNode } from "react";

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: "sm" | "md" | "lg" | "none";
}

const PADDING = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export default function Card({
  children,
  padding = "md",
  className = "",
  ...rest
}: Props) {
  return (
    <div
      className={`bg-surface-card rounded-card border border-ink-100 shadow-card ${PADDING[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
