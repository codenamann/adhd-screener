"use client";

import { Card, CardContent } from "@/components/ui/card";

function MetricCard({ label, value, subtext, valueClassName = "text-slate-900" }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className={`mt-2 text-3xl font-bold tracking-tight ${valueClassName}`}>
          {value}
        </div>
        <div className="mt-1.5 text-xs text-slate-400">{subtext}</div>
      </CardContent>
    </Card>
  );
}

export default function SummaryCards({ summary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <MetricCard
        label="Valid Study Sample"
        value={summary ? summary.validSampleCount : "—"}
        subtext={
          summary
            ? summary.repeatAttemptCount > 0
              ? `${summary.repeatAttemptCount} repeat run(s) excluded`
              : "Primary responses only"
            : "Loading..."
        }
      />

      <MetricCard
        label="Screening Match Rate (Part A ≥ 4)"
        value={summary ? `${summary.partAPrevalenceRate}%` : "—"}
        valueClassName="text-[#1967D2]"
        subtext={
          summary
            ? `${summary.partAPositiveCount} of ${summary.validSampleCount} primary responses`
            : "Loading..."
        }
      />

      <MetricCard
        label="Online / Offline Split"
        value={
          summary
            ? `${summary.publicPrimaryCount} / ${summary.adminOfflineCount}`
            : "—"
        }
        subtext={
          summary
            ? `${summary.publicPrimaryCount} online · ${summary.adminOfflineCount} offline`
            : "Loading..."
        }
      />
    </div>
  );
}
