import { cn } from "@/lib/utils";

export function Label({ className, ...props }) {
  return (
    <label
      className={cn("block text-xs font-semibold text-slate-600", className)}
      {...props}
    />
  );
}

