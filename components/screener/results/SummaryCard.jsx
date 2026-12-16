"use client";

import { Card, CardContent } from "@/components/ui/card";

export default function SummaryCard({ scores, displayName }) {
  return (
    <Card>
      <CardContent className="p-6 sm:p-7">
        <div
          className={`mb-2 text-xs font-semibold ${
            scores.isPartAPositive ? "text-amber-700" : "text-[#1967D2]"
          }`}
        >
          {scores.isPartAPositive
            ? "Higher screening match"
            : "Lower screening match"}
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
          {displayName
            ? `${displayName}, here is your summary`
            : "Here is your summary"}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
          {scores.isPartAPositive ? (
            <>
              Your responses match the higher-likelihood screening pattern on
              this checklist. This is a screening check, not a medical
              diagnosis, so consider speaking with a qualified professional or
              campus counsellor if these difficulties affect your daily life.
            </>
          ) : (
            <>
              Your responses show a lower match to the core screening pattern on
              this checklist. Occasional focus slips or restlessness can still
              happen from stress, poor sleep, or a heavy workload, though you
              can still get checked if it bothers you daily.
            </>
          )}
        </p>
      </CardContent>
    </Card>
  );
}
