import { cn } from "@/lib/utils";

export function TabsList({ className, ...props }) {
  return (
    <nav
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  );
}

export function TabsTrigger({ active, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-medium transition-all active:scale-[0.98] sm:min-h-[44px] sm:gap-2 sm:px-5 sm:text-sm",
        active
          ? "bg-[#1A73E8] text-white shadow-xs"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-[#F1F5F9]",
        className
      )}
      {...props}
    />
  );
}

