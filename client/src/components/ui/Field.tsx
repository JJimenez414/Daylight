import type { ReactNode } from "react";

// A labelled form row. `hint` is small helper text under the label.
type FieldProps = {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
};

export function Field({ label, hint, htmlFor, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block font-medium">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

// Shared look for text, number, time and select inputs (add a width: w-full, w-24, ...)
export const inputClass =
  "rounded-xl border border-line bg-card px-4 py-3 text-ink focus:border-accent focus:outline-2 focus:outline-accent/30";
