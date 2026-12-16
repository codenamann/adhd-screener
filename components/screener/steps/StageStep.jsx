"use client";

import { STAGE_OPTIONS } from "@/lib/asrsQuestions";
import { ChoiceRow } from "@/components/ui/choice-row";
import StepNav from "../StepNav";

export default function StageStep({ value, onSelect, onBack, onNext, error }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-500">Profile · 4 of 4</div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        What is your current academic or work stage?
      </h2>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {STAGE_OPTIONS.map((opt) => (
          <ChoiceRow
            key={opt.value}
            label={opt.label}
            selected={value === opt.value}
            onClick={() => onSelect(opt.value)}
            className="gap-3 px-4"
          />
        ))}
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>
      )}

      <StepNav onBack={onBack} onNext={onNext} nextLabel="Start Questions" />
    </div>
  );
}
