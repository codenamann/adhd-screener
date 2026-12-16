"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Custom shadcn/Pixel-style dropdown select with rounded option menu.
 */
export function Select({
  id,
  value,
  onValueChange,
  options = [],
  placeholder = "Select...",
  className,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-left text-sm outline-none transition hover:bg-slate-50 focus:border-[#1A73E8] focus:bg-white focus:ring-4 focus:ring-[#E8F0FE] disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-[#1A73E8] bg-white ring-4 ring-[#E8F0FE]",
          className
        )}
      >
        <span className={selectedOption ? "text-slate-900" : "text-slate-400"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150",
            open && "rotate-180 text-[#1A73E8]"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 left-0 z-30 mt-1.5 space-y-0.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onValueChange?.(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                    isSelected
                      ? "bg-[#E8F0FE] font-medium text-[#1967D2]"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
