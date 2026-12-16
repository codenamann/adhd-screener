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
  isRestarting,
  saveStatus,
  saveError,
}) {
  const scores = computeAsrsScores(answers);
  const displayName = demographics?.name?.trim();

  return (
    <div className="animate-step-in space-y-5">
      <SummaryCard scores={scores} displayName={displayName} />
      <SubscaleProfileCard scores={scores} />
      <DisclaimerCard />

      {saveStatus === "error" && saveError && (
        <Alert variant="destructive">
          Note: {saveError} Your results above were still calculated accurately
          on this screen.
        </Alert>
      )}

      <div className="flex justify-end pt-1">
        <Button
          onClick={onRetake}
          disabled={isRestarting}
          className="w-full sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          {isRestarting ? "Starting fresh..." : "Retake Check"}
        </Button>
      </div>
    </div>
  );
}
