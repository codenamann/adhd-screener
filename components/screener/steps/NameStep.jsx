"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function NameStep({ value, onChange, onSkip, onNext }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-500">Profile · 1 of 4</div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        What name should we use?
      </h2>
      <div className="mt-6">
        <Input
          type="text"
          value={value}
          maxLength={80}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onNext();
            }
          }}
          placeholder="Enter a name or nickname (optional)"
          className="min-h-[52px] text-base"
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button variant="tonal" onClick={onSkip} className="flex-1">
          Skip / Prefer not to say
        </Button>
        <Button onClick={onNext} className="flex-1">
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
