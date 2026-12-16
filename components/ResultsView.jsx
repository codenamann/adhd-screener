"use client";

import { RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { computeAsrsScores } from "@/lib/asrsScoring";
import DisclaimerCard from "./screener/results/DisclaimerCard";
import SubscaleProfileCard from "./screener/results/SubscaleProfileCard";
import SummaryCard from "./screener/results/SummaryCard";

export default function ResultsView({
  answers,
  demographics,
  onRetake,
  submitStatus,
  submitError,
  onRetrySubmit,
}) {
  const scores = computeAsrsScores(answers);
  const displayName = demographics?.name?.trim();

  return (
    <div className="animate-step-in space-y-4">
      <SummaryCard scores={scores} displayName={displayName} />
      <SubscaleProfileCard scores={scores} />
      <DisclaimerCard />

      {submitStatus === "error" && submitError && (
        <Alert
          variant="destructive"
          className="flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <span>
            Note: {submitError} Your summary above was still calculated
            accurately.
          </span>
          {onRetrySubmit && (
            <button
              type="button"
              onClick={onRetrySubmit}
              className="font-semibold underline underline-offset-2"
            >
              Retry save
            </button>
          )}
        </Alert>
      )}

      <div className="flex justify-end pt-1">
        <Button onClick={onRetake} className="w-full sm:w-auto">
          <RotateCcw className="h-4 w-4" />
          Retake Check
        </Button>
      </div>
    </div>
  );
}
