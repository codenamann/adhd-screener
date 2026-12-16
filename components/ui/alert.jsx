import { cn } from "@/lib/utils";

const ALERT_VARIANTS = {
  default: "bg-[#F1F5F9] text-slate-700",
  info: "bg-[#E8F0FE]/75 text-slate-700",
  success: "border border-emerald-200 bg-emerald-50 text-emerald-900",
  destructive: "border border-rose-200 bg-rose-50 text-rose-800",
};

export function Alert({ className, variant = "default", ...props }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl px-4 py-3.5 text-sm leading-relaxed",
        ALERT_VARIANTS[variant] || ALERT_VARIANTS.default,
        className
      )}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }) {
  return (
    <div
      className={cn("font-semibold text-slate-900", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }) {
  return <div className={cn("text-sm", className)} {...props} />;
}

