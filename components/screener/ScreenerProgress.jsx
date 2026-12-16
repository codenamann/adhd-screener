"use client";

import { Progress } from "@/components/ui/progress";

export default function ScreenerProgress({
  currentStep,
  totalSteps,
  progressPercent,
  saveStatus,
}) {
  return (
    <header className="mb-4 space-y-2.5 px-1">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Step {currentStep} of {totalSteps}
        </span>

        <div className="flex items-center gap-3">
          {saveStatus === "saving" && (
            <span className="text-[#1967D2]">Saving...</span>
          )}
          {saveStatus === "saved" && (
            <span className="text-slate-500">Saved</span>
          )}
          {saveStatus === "error" && (
            <span className="text-rose-600">Save paused</span>
          )}
          <span className="tabular-nums">{progressPercent}%</span>
        </div>
      </div>

      <Progress value={progressPercent} />
    </header>
  );
}

