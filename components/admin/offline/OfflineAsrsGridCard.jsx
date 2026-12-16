"use client";

import { ClipboardPlus } from "lucide-react";
import { ASRS_OPTIONS, ASRS_QUESTIONS } from "@/lib/asrsQuestions";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function OfflineAsrsGridCard({
  answers,
  liveScores,
  onSelectAnswer,
  errorMsg,
  isSubmitting,
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              ASRS-v1.1 Item Responses ({liveScores.answeredCount} / 18)
            </h3>
            <p className="text-xs text-slate-500">
              0 = Never, 1 = Rarely, 2 = Sometimes, 3 = Often, 4 = Very Often
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              Part A: {liveScores.partAShadedCount}/6
            </Badge>
            <Badge
              variant={liveScores.isPartAPositive ? "warning" : "default"}
            >
              {liveScores.isPartAPositive ? "Part A Positive" : "Below Cutoff"}
            </Badge>
            <Badge variant="secondary">
              Total: {liveScores.totalNumericScore}/72
            </Badge>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {ASRS_QUESTIONS.map((q) => {
            const selected = answers[String(q.id)];
            return (
              <div
                key={q.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex items-start gap-2.5 lg:max-w-[55%]">
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-6 min-w-[28px] items-center justify-center rounded-full px-2 text-xs font-bold",
                      q.part === "A"
                        ? "bg-[#E8F0FE] text-[#1967D2]"
                        : "bg-[#F1F5F9] text-slate-600"
                    )}
                  >
                    {q.id}
                  </span>
                  <span className="text-sm text-slate-800">{q.text}</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {ASRS_OPTIONS.map((opt) => {
                    const active = selected === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onSelectAnswer(q.id, opt.value)}
                        title={opt.label}
                        className={cn(
                          "min-h-[44px] rounded-xl border px-2 py-1.5 text-center transition",
                          active
                            ? "border-[#1A73E8] bg-[#1A73E8] text-white shadow-xs"
                            : "border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        <div className="text-xs font-bold">{opt.value}</div>
                        <div className="hidden text-[10px] leading-tight sm:block">
                          {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {errorMsg && (
          <Alert variant="destructive" className="mt-4">
            {errorMsg}
          </Alert>
        )}

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            <ClipboardPlus className="h-4 w-4" />
            {isSubmitting ? "Saving Entry..." : "Save Offline Participant"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

