"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepNav from "../StepNav";

const MIN_AGE = 14;
const MAX_AGE = 45;
const DEFAULT_AGE = 20;

export default function AgeStep({ value, onChange, onBack, onNext, error }) {
  const numericAge =
    Number.isInteger(Number(value)) &&
    Number(value) >= MIN_AGE &&
    Number(value) <= MAX_AGE
      ? Number(value)
      : DEFAULT_AGE;

  const fillPercent = ((numericAge - MIN_AGE) / (MAX_AGE - MIN_AGE)) * 100;

  const updateAge = (next) => {
    const clamped = Math.max(MIN_AGE, Math.min(MAX_AGE, Math.round(next)));
    onChange(clamped);
  };

  return (
    <div>
      <div className="text-xs font-medium text-slate-500">Profile · 2 of 4</div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        How old are you?
      </h2>

      {/* Centered Age Stepper */}
      <div className="mt-8 flex flex-col items-center">
        <div className="flex w-full max-w-xs items-center justify-between gap-4">
          <Button
            variant="tonal"
            size="icon"
            aria-label="Decrease age"
            disabled={numericAge <= MIN_AGE}
            onClick={() => updateAge(numericAge - 1)}
            className="text-slate-800"
          >
            <Minus className="h-5 w-5 shrink-0" strokeWidth={2.25} />
          </Button>

          <div className="text-center select-none">
            <div className="text-5xl font-bold tracking-tight text-slate-900 tabular-nums">
              {numericAge}
            </div>
            <div className="mt-1 text-sm font-medium text-slate-500">years</div>
          </div>

          <Button
            variant="tonal"
            size="icon"
            aria-label="Increase age"
            disabled={numericAge >= MAX_AGE}
            onClick={() => updateAge(numericAge + 1)}
            className="text-slate-800"
          >
            <Plus className="h-5 w-5 shrink-0" strokeWidth={2.25} />
          </Button>
        </div>

        {/* Smooth Range Slider */}
        <div className="mt-8 w-full">
          <input
            type="range"
            aria-label="Select age"
            min={MIN_AGE}
            max={MAX_AGE}
            step={1}
            value={numericAge}
            onChange={(e) => updateAge(Number(e.target.value))}
            className="pixel-slider w-full"
            style={{
              background: `linear-gradient(to right, #1A73E8 0%, #1A73E8 ${fillPercent}%, #E2E8F0 ${fillPercent}%, #E2E8F0 100%)`,
            }}
          />
          <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-slate-400 tabular-nums">
            <span>{MIN_AGE}</span>
            <span>{MAX_AGE}</span>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>
      )}

      <StepNav onBack={onBack} onNext={onNext} />
    </div>
  );
}
