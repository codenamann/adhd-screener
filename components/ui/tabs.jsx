import { cn } from "@/lib/utils";

export function TabsList({ className, ...props }) {
  return (
    <nav
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  );
}

export function TabsTrigger({ active, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all active:scale-[0.98]",
        active
          ? "bg-[#1A73E8] text-white shadow-xs"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-[#F1F5F9]",
        className
      )}
      {...props}
    />
  );
}

