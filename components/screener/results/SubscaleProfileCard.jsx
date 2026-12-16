"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function SubscaleBar({
  title,
  score,
  max,
  percent,
  description,
  labelColorClass,
  barColorClass,
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        <span className={`text-sm font-semibold ${labelColorClass}`}>
          {score} / {max} ({percent}%)
        </span>
      </div>
      <Progress
        value={percent}
        className="h-3.5 bg-[#F1F5F9]"
        indicatorClassName={barColorClass}
      />
      <p className="mt-1.5 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default function SubscaleProfileCard({ scores }) {
  return (
    <Card>
      <CardContent>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Subscale Profile
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Frequency totals across the two ASRS symptom domains
          </p>
        </div>

        <div className="space-y-5">
          <SubscaleBar
            title="Inattention & Task Focus"
            score={scores.inattentionScore}
            max={scores.inattentionMax}
            percent={scores.inattentionPercent}
            description="Items 1–4 & 7–11: task follow-through, organization, memory, and sustained attention."
            labelColorClass="text-[#1967D2]"
            barColorClass="bg-[#1A73E8]"
          />

          <SubscaleBar
            title="Restlessness & Impulsivity"
            score={scores.hyperactivityScore}
            max={scores.hyperactivityMax}
            percent={scores.hyperactivityPercent}
            description="Items 5–6 & 12–18: physical restlessness, unwinding difficulty, and conversational impulsivity."
            labelColorClass="text-indigo-700"
            barColorClass="bg-indigo-500"
          />
        </div>
      </CardContent>
    </Card>
  );
}

