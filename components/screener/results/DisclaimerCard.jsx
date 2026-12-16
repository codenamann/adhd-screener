"use client";

import { Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";

export default function DisclaimerCard() {
  return (
    <Alert variant="info" className="rounded-[24px] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1967D2]" />
        <p className="text-xs leading-relaxed text-slate-600 sm:text-[13px]">
          This self-check reflects everyday habits over the past 6 months and is
          not a medical diagnosis. If these patterns affect your daily life,
          consider speaking with a qualified healthcare professional or campus
          counsellor.
        </p>
      </div>
    </Alert>
  );
}
