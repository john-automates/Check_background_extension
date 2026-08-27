"use client";

type Option<T extends string> = { value: T; label: string };

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly Option<T>[] | Option<T>[];
  value: T | "";
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold/85">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-md border px-3.5 text-sm font-semibold tracking-wide transition ${
                active
                  ? "border-flag bg-flag text-turf"
                  : "border-white/15 bg-white/5 text-chalk hover:border-gold/50 hover:bg-white/10"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gold/85">
      {children}
    </span>
  );
}

export const fieldClassName =
  "min-h-11 w-full rounded-md border border-white/15 bg-[#07140d] px-3 text-chalk outline-none transition placeholder:text-white/30 focus:border-gold";
