"use client";

import { RotateCcw } from "lucide-react";
import { GENDER_OPTIONS, STAGE_OPTIONS } from "@/lib/asrsQuestions";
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
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Offline / Classroom Participant Entry
            </h2>
            <p className="text-sm text-slate-500">
              Each submission generates an independent{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                OFF-XXX
              </code>{" "}
              ID and bypasses public IP-thread grouping.
            </p>
          </div>
          <Button variant="tonal" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Form
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="offline-batch">
              Batch Label (kept across entries)
            </Label>
            <Input
              id="offline-batch"
              value={batchLabel}
              maxLength={80}
              onChange={(e) => onBatchLabelChange(e.target.value)}
              placeholder="e.g. Classroom Batch 1"
              className="min-h-[46px]"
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
              className="min-h-[46px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="offline-age">Age (13–60) *</Label>
            <Input
              id="offline-age"
              type="number"
              min={13}
              max={60}
              value={age}
              onChange={(e) => onAgeChange(e.target.value)}
              placeholder="e.g. 19"
              className="min-h-[46px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="offline-gender">Gender *</Label>
            <Select
              id="offline-gender"
              value={gender}
              onChange={(e) => onGenderChange(e.target.value)}
              className="min-h-[46px]"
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

        <div className="mt-4">
          <Label className="mb-2">Academic / Work Stage *</Label>
          <div className="flex flex-wrap gap-2">
            {STAGE_OPTIONS.map((s) => {
              const selected = stage === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => onStageChange(s.value)}
                  className={cn(
                    "min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition",
                    selected
                      ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]"
                      : "border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

