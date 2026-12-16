"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StepNav({
  onBack,
  onNext,
  nextLabel = "Next",
  showNext = true,
}) {
  return (
    <div className="mt-6 flex items-center justify-between gap-3">
      <Button variant="outline" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      {showNext && (
        <Button onClick={onNext}>
          {nextLabel}
          <ArrowRight className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

