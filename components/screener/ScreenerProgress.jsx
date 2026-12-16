"use client";

import { Progress } from "@/components/ui/progress";

export default function ScreenerProgress({
  currentStep,
  totalSteps,
  progressPercent,
  onStartOver,
}) {
  return (
    <header className="mb-4 space-y-2.5 px-1">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Step {currentStep} of {totalSteps}
        </span>

        <div className="flex items-center gap-3">
          {onStartOver && (
            <button
              type="button"
              onClick={onStartOver}
              className="text-slate-400 transition hover:text-slate-700 hover:underline underline-offset-2"
            >
              Start over
            </button>
          )}
          <span className="tabular-nums">{progressPercent}%</span>
        </div>
      </div>

      <Progress value={progressPercent} />
    </header>
  );
}
