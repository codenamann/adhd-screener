"use client";

import { ASRS_OPTIONS } from "@/lib/asrsQuestions";
import { ChoiceRow } from "@/components/ui/choice-row";
import StepNav from "./StepNav";

export default function AsrsQuestionCard({
  question,
  selectedValue,
  onSelect,
  onBack,
  onNext,
  error,
  isLast,
}) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
        <span
          className={
            question.part === "A" ? "text-[#1967D2]" : "text-slate-500"
          }
        >
          {question.part === "A"
            ? "Part A: Core Screener (1–6)"
            : "Part B: Additional Symptoms (7–18)"}
        </span>

        <span className="text-slate-500">Question {question.id} of 18</span>
      </div>

      <p className="mt-3 text-xs font-medium text-slate-400">
        Over the past 6 months, how often have you...
      </p>

      <h2 className="mt-1 text-[17px] font-semibold leading-snug tracking-tight text-slate-900 sm:text-lg">
        {question.text}
      </h2>

      {question.hint && (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          {question.hint}
        </p>
      )}

      <div className="mt-5 space-y-2">
        {ASRS_OPTIONS.map((option) => (
          <ChoiceRow
            key={option.value}
            leading={option.value}
            label={option.label}
            selected={selectedValue === option.value}
            onClick={() => onSelect(option.value)}
            className="min-h-[48px] py-2.5 text-[15px]"
          />
        ))}
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>
      )}

      <StepNav
        onBack={onBack}
        onNext={onNext}
        nextLabel={isLast ? "View Results" : "Next"}
        showNext={selectedValue !== undefined}
      />
    </div>
  );
}

