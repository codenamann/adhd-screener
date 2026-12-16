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

        <p className="mt-3.5 text-center text-xs leading-relaxed text-slate-500">
          Questions mentioning &ldquo;projects,&rdquo; &ldquo;work,&rdquo; or
          &ldquo;meetings&rdquo; also apply to assignments, exam prep, classes,
          and everyday tasks.
        </p>

        {error && (
          <Alert variant="destructive" className="mt-4">
            {error}
          </Alert>
        )}

        <div className="mt-6">
          <Button
            size="lg"
            onClick={onStart}
            disabled={isStarting}
            className="w-full"
          >
            {isStarting ? "Starting..." : "Start Check"}
            {!isStarting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
