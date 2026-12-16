import { cn } from "@/lib/utils";

const BADGE_VARIANTS = {
  default: "bg-[#E8F0FE] text-[#1967D2]",
  secondary: "bg-[#F1F5F9] text-slate-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  outline: "border border-slate-200 bg-white text-slate-600",
};

export function Badge({ className, variant = "default", ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default,
        className
      )}
      {...props}
    />
  );
}

