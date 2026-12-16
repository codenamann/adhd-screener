"use client";

import { Card, CardContent } from "@/components/ui/card";

function StatCard({ label, value, subtext, valueClassName = "text-slate-900" }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </div>
        <div className={`mt-2 text-3xl font-bold ${valueClassName}`}>
          {value}
        </div>
        <div className="mt-1 text-xs text-slate-500">{subtext}</div>
      </CardContent>
    </Card>
  );
}

export default function SummaryCards({ summary }) {
  const completedSubtext = summary
    ? summary.includeRepeats
      ? `${summary.primaryCompletedCount} primary · ${summary.repeatAttemptCount} repeat`
      : `${summary.repeatAttemptCount} repeat run(s) excluded`
    : "Loading...";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label={summary?.includeRepeats ? "All Completed" : "Primary Sample"}
        value={summary ? summary.totalCompleted : "—"}
        subtext={completedSubtext}
      />

      <StatCard
        label="Public vs. Admin Offline"
        value={
          summary
            ? `${summary.publicCompletedCount} / ${summary.adminOfflineCount}`
            : "—"
        }
        subtext={
          summary
            ? `${summary.uniqueIpThreadCount} unique public IP threads`
            : "Loading..."
        }
      />

      <StatCard
        label="Part A Positive (>= 4)"
        value={summary ? `${summary.partAPrevalenceRate}%` : "—"}
        valueClassName="text-[#1967D2]"
        subtext={
          summary
            ? `${summary.partAPositiveCount} of ${summary.totalCompleted} responses`
            : "Loading..."
        }
      />

      <Card>
        <CardContent className="p-5 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Age-Bracket Breakdown
          </div>
          {summary ? (
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              {["15-17", "18-21", "22-25", "Other"].map((bracket) => (
                <div
                  key={bracket}
                  className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-2 py-1"
                >
                  <span className="font-medium text-slate-600">{bracket}</span>
                  <span className="font-bold text-slate-900">
                    {summary.ageBrackets?.[bracket] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-2 text-sm text-slate-400">Loading...</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
