"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { ASRS_OPTIONS } from "@/lib/asrsQuestions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChoiceRow } from "@/components/ui/choice-row";
import { Progress } from "@/components/ui/progress";

export default function OfflineQuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedValue,
  onSelect,
  onBack,
  onNext,
  isSaving,
  errorMsg,
  onReset,
}) {
  const progressPercent = Math.round((questionNumber / totalQuestions) * 100);

  return (
    <div className="space-y-4">
      <header className="space-y-2.5 px-1">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>
            Question {questionNumber} of {totalQuestions}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReset}
              disabled={isSaving}
              className="text-slate-400 transition hover:text-slate-700 hover:underline underline-offset-2 disabled:opacity-50"
            >
              Reset
            </button>
            <span className="tabular-nums">{progressPercent}%</span>
          </div>
        </div>

        <Progress value={progressPercent} />
      </header>

      <Card key={question.id} className="animate-step-in">
        <CardContent className="p-6 sm:p-8">
          <div className="text-xs font-medium text-slate-400">Past 6 months</div>

          <h2 className="mt-1.5 text-[18px] font-semibold leading-snug tracking-tight text-slate-900 sm:text-xl">
            {question.text}
          </h2>

          <div className="mt-5 space-y-2">
            {ASRS_OPTIONS.map((option) => (
              <ChoiceRow
                key={option.value}
                label={option.label}
                selected={selectedValue === option.value}
                onClick={() => !isSaving && onSelect(option.value)}
                className="min-h-[48px] px-4 py-3"
              />
            ))}
          </div>

          {errorMsg && (
            <Alert variant="destructive" className="mt-4">
              {errorMsg}
            </Alert>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="outline" onClick={onBack} disabled={isSaving}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {selectedValue !== undefined && (
              <Button onClick={onNext} disabled={isSaving}>
                {isSaving
                  ? "Saving..."
                  : questionNumber === totalQuestions
                    ? "Save & Finish"
                    : "Next"}
                {!isSaving && <ArrowRight className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

