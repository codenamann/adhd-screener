"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { GENDER_OPTIONS, STAGE_OPTIONS } from "@/lib/asrsQuestions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function OfflineDemographicsCard({
  batchLabel,
  onBatchLabelChange,
  name,
  onNameChange,
  age,
  onAgeChange,
  gender,
  onGenderChange,
  stage,
  onStageChange,
  onReset,
  onStartQuestions,
  errorMsg,
}) {
  return (
    <Card className="animate-step-in">
      <CardContent className="p-6 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Step 1 · Participant Profile
            </div>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              Offline / Classroom Entry
            </h2>
          </div>

          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </Button>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="offline-batch">Batch Label (Optional)</Label>
              <Input
                id="offline-batch"
                value={batchLabel}
                maxLength={80}
                onChange={(e) => onBatchLabelChange(e.target.value)}
                placeholder="e.g. Classroom Batch 1"
                className="min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offline-name">Name / Code (Optional)</Label>
              <Input
                id="offline-name"
                value={name}
                maxLength={80}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Optional"
                className="min-h-[48px]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="offline-age">Age (13–60) *</Label>
              <Input
                id="offline-age"
                type="number"
                inputMode="numeric"
                min={13}
                max={60}
                value={age}
                onChange={(e) => onAgeChange(e.target.value)}
                placeholder="e.g. 19"
                className="min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="offline-gender">Gender *</Label>
              <Select
                id="offline-gender"
                value={gender}
                onChange={(e) => onGenderChange(e.target.value)}
                className="min-h-[48px]"
              >
                <option value="">Select...</option>
                {GENDER_OPTIONS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label className="mb-2">Academic / Work Stage *</Label>
            <div className="grid grid-cols-2 gap-2.5">
              {STAGE_OPTIONS.map((s) => {
                const selected = stage === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => onStageChange(s.value)}
                    className={cn(
                      "min-h-[48px] rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition active:scale-[0.99]",
                      selected
                        ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2] ring-1 ring-[#1A73E8]/25"
                        : "border-slate-200/80 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {errorMsg && (
          <Alert variant="destructive" className="mt-5">
            {errorMsg}
          </Alert>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            type="button"
            onClick={onStartQuestions}
            className="w-full sm:w-auto"
          >
            Start Questions
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
