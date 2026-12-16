import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Selectable Material 3 / shadcn-style radio option card with 48px+ tap target.
 */
export function ChoiceRow({ label, leading, selected, onClick, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-[48px] w-full items-center justify-between rounded-2xl border px-5 py-2.5 text-left text-[15px] transition-all active:scale-[0.99]",
        selected
          ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2] shadow-xs ring-1 ring-[#1A73E8]/25"
          : "border-slate-200/80 bg-[#F8FAFC] text-slate-800 hover:border-slate-300 hover:bg-slate-50",
        className,
      )}
    >
      <div className="flex items-center gap-3.5">
        {leading !== undefined && (
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
              selected
                ? "bg-[#1A73E8] text-white"
                : "bg-white text-slate-500 ring-1 ring-slate-200",
            )}
          >
            {leading}
          </span>
        )}
        <span className="font-medium">{label}</span>
      </div>

      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          selected
            ? "border-[#1A73E8] bg-[#1A73E8] text-white"
            : "border-slate-300 bg-white",
        )}
      >
        {selected && <Check className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
