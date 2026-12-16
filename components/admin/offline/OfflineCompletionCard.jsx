"use client";

import { Check, CheckCircle2, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import SubscaleProfileCard from "@/components/screener/results/SubscaleProfileCard";
import SummaryCard from "@/components/screener/results/SummaryCard";

export default function OfflineCompletionCard({
  savedRecord,
  onAddNext,
  onDone,
}) {
  const scores = savedRecord?.scores || {};
  const displayName = savedRecord?.demographics?.name?.trim();

  return (
    <div className="animate-step-in space-y-4">
      <Alert
        variant="success"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-5 py-4"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <div className="text-sm">
            <span className="font-semibold">
              Saved {savedRecord.offlineParticipantNumber}
            </span>
            {savedRecord.batchLabel && (
              <Badge variant="outline" className="ml-2 text-emerald-800">
                {savedRecord.batchLabel}
              </Badge>
            )}
          </div>
        </div>
        <span className="text-xs font-medium text-emerald-700">
          Part A: {scores.partAShadedCount ?? 0}/6 · Total:{" "}
          {scores.totalNumericScore ?? 0}/72
        </span>
      </Alert>

      <SummaryCard scores={scores} displayName={displayName} />
      <SubscaleProfileCard scores={scores} />

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={onDone}
          className="w-full sm:w-auto"
        >
          <Check className="h-4 w-4" />
          Done
        </Button>

        <Button onClick={onAddNext} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add Next Participant
        </Button>
      </div>
    </div>
  );
}

