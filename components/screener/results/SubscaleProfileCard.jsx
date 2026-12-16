"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getFrequencyLabel } from "@/lib/asrsScoring";

function SubscaleBar({
  title,
  frequencyLabel,
  percent,
  labelColorClass,
  barColorClass,
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-slate-800">{title}</span>
        <span
          className={`text-sm font-semibold tabular-nums ${labelColorClass}`}
        >
          {frequencyLabel}{" "}
          <span className="font-medium text-slate-400">({percent}%)</span>
        </span>
      </div>
      <Progress
        value={percent}
        className="h-3 bg-[#F1F5F9]"
        indicatorClassName={barColorClass}
      />
    </div>
  );
}

export default function SubscaleProfileCard({ scores }) {
  const inattentionFreq = getFrequencyLabel(
    scores.inattentionScore,
    scores.inattentionMax
  );
  const hyperactivityFreq = getFrequencyLabel(
    scores.hyperactivityScore,
    scores.hyperactivityMax
  );

  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-7">
        <SubscaleBar
          title="Trouble Staying Focused & Finishing"
          frequencyLabel={inattentionFreq}
          percent={scores.inattentionPercent}
          labelColorClass="text-[#1967D2]"
          barColorClass="bg-[#1A73E8]"
        />

        <SubscaleBar
          title="Restlessness & Impulsivity"
          frequencyLabel={hyperactivityFreq}
          percent={scores.hyperactivityPercent}
          labelColorClass="text-indigo-700"
          barColorClass="bg-indigo-500"
        />
      </CardContent>
    </Card>
  );
}
