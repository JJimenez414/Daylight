import type { ReactNode } from "react";

type ChipProps = {
  children: ReactNode;
  variant?: "filled" | "outline";
};

export function Chip({ children, variant = "filled" }: ChipProps) {
  const style = variant === "filled" ? "bg-muted text-ink" : "border border-line bg-card text-ink";

  return (
    <span className={`inline-flex rounded-full px-3.5 py-1.5 text-sm ${style}`}>{children}</span>
  );
}
