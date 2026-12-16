"use client";

import { Card, CardContent } from "@/components/ui/card";
import { GENDER_LABELS, STAGE_LABELS } from "@/lib/adminFormatters";
import SummaryCards from "./SummaryCards";

function BreakdownRow({ label, count, total, accentClass = "bg-[#1A73E8]" }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {count}{" "}
          <span className="font-normal text-slate-400">({pct}%)</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${accentClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function OverviewTab({ summary }) {
  const validTotal = summary?.validSampleCount || 0;
  const ageBrackets = summary?.ageBrackets || {};
  const stageCounts = summary?.stageCounts || {};
  const genderCounts = summary?.genderCounts || {};

  const bracketOrder = ["15-17", "18-21", "22-25", "Other"];

  return (
    <div className="space-y-5">
      <SummaryCards summary={summary} />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Card 1: Age Bracket Breakdown */}
        <Card>
          <CardContent className="p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Age Bracket Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Primary sample count and Part A ≥ 4 matches per age group
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {bracketOrder.map((bracket) => {
                const stats = ageBrackets[bracket] || { total: 0, positive: 0 };
                const rate =
                  stats.total > 0
                    ? Math.round((stats.positive / stats.total) * 100)
                    : 0;

                return (
                  <div
                    key={bracket}
                    className="flex items-center justify-between py-3 first:pt-1 last:pb-1"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {bracket === "Other" ? "Other Ages" : `Ages ${bracket}`}
                      </div>
                      <div className="text-xs text-slate-400">
                        {stats.total > 0
                          ? `${rate}% match rate`
                          : "No responses yet"}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="rounded-full bg-[#F1F5F9] px-3 py-1 font-semibold text-slate-700 tabular-nums">
                        {stats.total} total
                      </span>
                      <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-800 tabular-nums">
                        {stats.positive} match 4+
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Stage & Gender Breakdown */}
        <Card>
          <CardContent className="p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Stage &amp; Gender Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Distribution across the primary study sample
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Academic / Work Stage
                </div>
                {Object.entries(STAGE_LABELS).map(([key, label]) => (
                  <BreakdownRow
                    key={key}
                    label={label}
                    count={stageCounts[key] || 0}
                    total={validTotal}
                    accentClass="bg-[#1A73E8]"
                  />
                ))}
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Gender
                </div>
                {Object.entries(GENDER_LABELS).map(([key, label]) => (
                  <BreakdownRow
                    key={key}
                    label={label}
                    count={genderCounts[key] || 0}
                    total={validTotal}
                    accentClass="bg-indigo-500"
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
