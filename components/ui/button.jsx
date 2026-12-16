import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  default:
    "bg-[#1A73E8] text-white hover:bg-[#1557B0] shadow-xs",
  secondary:
    "bg-[#E8F0FE] text-[#1967D2] hover:bg-[#D3E3FD]",
  outline:
    "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  tonal:
    "border border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100",
  ghost:
    "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  destructive:
    "border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200",
};

const SIZE_CLASSES = {
  default: "min-h-[48px] px-6 py-2.5 text-sm",
  sm: "min-h-[40px] px-4 py-2 text-xs",
  lg: "min-h-[52px] px-7 py-3.5 text-[15px]",
  icon: "h-[52px] w-[52px] shrink-0 p-0",
};

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        SIZE_CLASSES[size] || SIZE_CLASSES.default,
        className
      )}
      {...props}
    />
  );
}

