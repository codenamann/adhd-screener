"use client";

import { Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";

export default function DisclaimerCard() {
  return (
    <Alert variant="info" className="rounded-[28px] p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1967D2]" />
        <div className="space-y-1.5 text-sm leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">
            Important Non-Diagnostic Note
          </p>
          <p>
            This self-check reflects the frequency of everyday experiences over
            the past 6 months and is{" "}
            <strong>not a medical or clinical diagnosis</strong>. High scores
            can also be influenced by stress, sleep, anxiety, or academic
            workload.
          </p>
          <p>
            If these patterns are causing ongoing difficulty in your studies,
            work, or daily life, consider speaking with a qualified mental health
            professional or your campus counsellor.
          </p>
        </div>
      </div>
    </Alert>
  );
}

