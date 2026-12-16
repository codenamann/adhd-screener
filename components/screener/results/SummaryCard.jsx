"use client";

import { Card, CardContent } from "@/components/ui/card";

function MetricTile({ label, value, max }) {
  return (
    <div className="rounded-2xl bg-[#F8FAFC] p-3.5 text-center ring-1 ring-slate-200/70">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-slate-900">
        {value}
        <span className="text-sm font-medium text-slate-400"> / {max}</span>
      </div>
    </div>
  );
}

export default function SummaryCard({ scores, displayName }) {
  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <span
            className={
              scores.isPartAPositive ? "text-amber-700" : "text-[#1967D2]"
            }
          >
            {scores.isPartAPositive
              ? "Elevated Symptom Consistency (4+ of 6)"
              : "Below Screening Threshold (< 4)"}
          </span>
          <span className="text-slate-400">WHO ASRS-v1.1</span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {displayName
            ? `${displayName}, here is your symptom summary`
            : "Your Symptom Breakdown"}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {scores.isPartAPositive ? (
            <>
              In Part A (Core Screener),{" "}
              <strong className="font-semibold text-slate-900">
                {scores.partAShadedCount} out of 6
              </strong>{" "}
              items met the standardized WHO frequency threshold. Scores of 4 or
              more on Part A indicate self-reported symptom patterns highly
              consistent with adult ADHD over the past 6 months.
            </>
          ) : (
            <>
              In Part A (Core Screener),{" "}
              <strong className="font-semibold text-slate-900">
                {scores.partAShadedCount} out of 6
              </strong>{" "}
              items met the standardized WHO frequency threshold. This falls
              below the 4-item Part A screening cutoff for adult ADHD symptom
              consistency.
            </>
          )}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <MetricTile
            label="Part A Shaded"
            value={scores.partAShadedCount}
            max={6}
          />
          <MetricTile
            label="Part B Shaded"
            value={scores.partBShadedCount}
            max={12}
          />
          <MetricTile
            label="Total Score"
            value={scores.totalNumericScore}
            max={72}
          />
        </div>
      </CardContent>
    </Card>
  );
}

