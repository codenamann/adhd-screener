"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { ASRS_OPTIONS } from "@/lib/asrsQuestions";
import { ChoiceRow } from "@/components/ui/choice-row";
import { cn } from "@/lib/utils";
import StepNav from "./StepNav";

export default function AsrsQuestionCard({
  question,
  selectedValue,
  onSelect,
  onBack,
  onNext,
  error,
  isLast,
  preferredLanguage = "en",
  onLanguageChange,
}) {
  const [showExample, setShowExample] = useState(false);
  const isHindi = preferredLanguage === "hi";

  const promptEyebrow = isHindi ? "पिछले 6 महीने" : "Past 6 months";
  const questionText = isHindi ? question.textHi : question.text;
  const exampleText = isHindi ? question.exampleHi : question.exampleEn;
  const exampleButtonLabel = isHindi ? "उदाहरण" : "Example";

  return (
    <div>
      {/* Compact top header: Eyebrow + EN | हिंदी toggle */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">
          {promptEyebrow}
        </span>

        <div
          role="group"
          aria-label="Language toggle"
          className="inline-flex items-center rounded-full bg-[#F1F5F9] p-0.5 ring-1 ring-slate-200/80"
        >
          <button
            type="button"
            onClick={() => onLanguageChange?.("en")}
            aria-pressed={!isHindi}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
              !isHindi
                ? "bg-white text-[#1967D2] shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange?.("hi")}
            aria-pressed={isHindi}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition",
              isHindi
                ? "bg-white text-[#1967D2] shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Main Question Heading */}
      <h2 className="mt-2 text-[18px] font-semibold leading-snug tracking-tight text-slate-900 sm:text-xl">
        {questionText}
      </h2>

      {/* Collapsible Example Pill & Box */}
      <div className="mt-2.5">
        <button
          type="button"
          onClick={() => setShowExample((prev) => !prev)}
          aria-expanded={showExample}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
            showExample
              ? "border-[#1A73E8]/30 bg-[#E8F0FE] text-[#1967D2]"
              : "border-slate-200/80 bg-slate-50 text-slate-600 hover:bg-slate-100"
          )}
        >
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>{exampleButtonLabel}</span>
        </button>

        {showExample && (
          <div className="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            {exampleText}
          </div>
        )}
      </div>

      {/* 5 Frequency Options (numeric values 0..4 unchanged) */}
      <div className="mt-5 space-y-2">
        {ASRS_OPTIONS.map((option) => (
          <ChoiceRow
            key={option.value}
            label={isHindi ? option.labelHi : option.label}
            selected={selectedValue === option.value}
            onClick={() => onSelect(option.value)}
            className="min-h-[48px] px-4 py-3"
          />
        ))}
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>
      )}

      <StepNav
        onBack={onBack}
        onNext={onNext}
        backLabel={isHindi ? "पीछे" : "Back"}
        nextLabel={
          isLast
            ? isHindi
              ? "परिणाम देखें"
              : "View Results"
            : isHindi
              ? "आगे"
              : "Next"
        }
        showNext={selectedValue !== undefined}
      />
    </div>
  );
}
