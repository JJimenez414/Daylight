type ToggleProps = {
  checked: boolean;
  label: string; // for screen readers, e.g. "Hue color lamp 1"
  onChange?: (checked: boolean) => void;
};

export function Toggle({ checked, label, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-10 w-17 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-accent" : "bg-off"
      }`}
    >
      <span
        className={`inline-block h-8 w-8 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-8" : "translate-x-1"
        }`}
      />
    </button>
  );
}
