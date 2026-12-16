"use client";

import { ArrowRight } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function WelcomeCard({ onStart, isStarting, error }) {
  return (
    <Card className="animate-step-in">
      <CardContent className="sm:p-9">
        <h1 className="text-3xl text-center font-semibold tracking-tight text-slate-900 sm:text-[34px] sm:leading-tight">
          Check Your ADHD Signs
        </h1>

        <Alert className="mt-5 text-slate-600">
          This is an educational self-screening tool for academic research, not
          a medical or clinical diagnosis.
        </Alert>

        {error && (
          <Alert variant="destructive" className="mt-4">
            {error}
          </Alert>
        )}

        <div className="mt-6">
          <div className="gemini-cta-wrap">
            <span aria-hidden="true" className="gemini-cta-aura" />
            <span aria-hidden="true" className="gemini-cta-border" />
            <Button
              size="lg"
              onClick={onStart}
              disabled={isStarting}
              className="relative w-full bg-[#1A73E8] hover:bg-[#1664CE]"
            >
              {isStarting ? "Starting..." : "Start Check"}
              {!isStarting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
