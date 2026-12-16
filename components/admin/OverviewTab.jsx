"use client";

import { Card, CardContent } from "@/components/ui/card";
import { GENDER_LABELS, STAGE_LABELS } from "@/lib/adminFormatters";
import SummaryCards from "./SummaryCards";

const STAGE_COLORS = {
  school: "bg-sky-500",
  ug: "bg-[#1A73E8]",
  pg: "bg-indigo-500",
  working_other: "bg-slate-400",
};

const GENDER_COLORS = {
  female: "bg-violet-500",
  male: "bg-[#1A73E8]",
  non_binary: "bg-teal-500",
  prefer_not_to_say: "bg-slate-300",
};

function SegmentedBreakdown({ title, items }) {
  const total = items.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

  return (
    <div>
      <div className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </div>

      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {total > 0 &&
          items.map((item) => {
            if (!item.count) return null;
            const widthPct = (item.count / total) * 100;
            return (
              <div
                key={item.key}
                title={`${item.label}: ${item.count}`}
                className={`h-full transition-all duration-300 ${item.colorClass}`}
                style={{ width: `${widthPct}%` }}
              />
            );
          })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.colorClass}`}
              />
              <span className="truncate font-medium text-slate-700">
                {item.label}
              </span>
            </div>
            <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OverviewTab({ summary }) {
  const ageBrackets = summary?.ageBrackets || {};
  const stageCounts = summary?.stageCounts || {};
  const genderCounts = summary?.genderCounts || {};

  const bracketOrder = ["15-17", "18-21", "22-25", "Other"];

  const stageItems = Object.entries(STAGE_LABELS).map(([key, label]) => ({
    key,
    label,
    count: Number(stageCounts[key]) || 0,
    colorClass: STAGE_COLORS[key] || "bg-slate-400",
  }));

  const genderItems = Object.entries(GENDER_LABELS).map(([key, label]) => ({
    key,
    label,
    count: Number(genderCounts[key]) || 0,
    colorClass: GENDER_COLORS[key] || "bg-slate-300",
  }));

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

            <SegmentedBreakdown
              title="Academic / Work Stage"
              items={stageItems}
            />

            <div className="my-4 border-t border-slate-100" />

            <SegmentedBreakdown title="Gender" items={genderItems} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
