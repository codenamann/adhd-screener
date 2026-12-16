"use client";

import { useEffect, useRef, useState } from "react";
import { ASRS_QUESTIONS } from "@/lib/asrsQuestions";
import { useDebouncedSave } from "@/hooks/useDebouncedSave";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import AsrsQuestionCard from "./screener/AsrsQuestionCard";
import ScreenerProgress from "./screener/ScreenerProgress";
import WelcomeCard from "./screener/WelcomeCard";
import AgeStep from "./screener/steps/AgeStep";
import GenderStep from "./screener/steps/GenderStep";
import NameStep from "./screener/steps/NameStep";
import StageStep from "./screener/steps/StageStep";
import ResultsView from "./ResultsView";

const PROFILE_STEPS_COUNT = 4;
const TOTAL_STEPS = PROFILE_STEPS_COUNT + ASRS_QUESTIONS.length;
const LANGUAGE_STORAGE_KEY = "asrs_preferred_language";

const INITIAL_DEMOGRAPHICS = {
  name: "",
  age: 20,
  gender: "",
  stage: "",
};

export default function PublicScreener() {
  const [screen, setScreen] = useState("welcome"); // "welcome" | "questions" | "results"
  const [stepIndex, setStepIndex] = useState(0);

  const [attemptId, setAttemptId] = useState(null);
  const [demographics, setDemographics] = useState(INITIAL_DEMOGRAPHICS);
  const [answers, setAnswers] = useState({});

  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState(null);
  const [stepError, setStepError] = useState(null);
  const [preferredLanguage, setPreferredLanguage] = useState("en");

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === "en" || saved === "hi") {
        setPreferredLanguage(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const handleLanguageChange = (lang) => {
    const next = lang === "hi" ? "hi" : "en";
    setPreferredLanguage(next);
    try {
      window.sessionStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions
    }
  };

  const autoAdvanceTimerRef = useRef(null);
  const { saveStatus, saveError, scheduleSave, flushSave, clearTimers } =
    useDebouncedSave(attemptId);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  const handleStartCheck = async () => {
    if (isStarting) return;
    setIsStarting(true);
    setStartError(null);
    clearAutoAdvance();
    clearTimers();

    try {
      const response = await fetch("/api/screenings/start", { method: "POST" });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.attemptId) {
        setStartError(
          data?.error ||
            "Unable to start a new check right now. Please try again shortly."
        );
        setIsStarting(false);
        return;
      }

      setAttemptId(data.attemptId);
      setDemographics(INITIAL_DEMOGRAPHICS);
      setAnswers({});
      setStepIndex(0);
      setStepError(null);
      setScreen("questions");
    } catch {
      setStartError(
        "Network error while connecting to the study server. Please try again."
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleBack = () => {
    clearAutoAdvance();
    setStepError(null);
    if (stepIndex === 0) {
      setScreen("welcome");
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const validateAndAdvanceProfile = () => {
    setStepError(null);

    if (stepIndex === 0) {
      scheduleSave({ demographics: { name: demographics.name.trim() || null } });
      setStepIndex(1);
      return;
    }

    if (stepIndex === 1) {
      const parsedAge = Number(demographics.age);
      if (
        demographics.age === "" ||
        !Number.isInteger(parsedAge) ||
        parsedAge < 13 ||
        parsedAge > 60
      ) {
        setStepError("Please enter a valid age between 13 and 60.");
        return;
      }
      scheduleSave({ demographics: { age: parsedAge } });
      setStepIndex(2);
      return;
    }

    if (stepIndex === 2) {
      if (!demographics.gender) {
        setStepError("Please select an option to continue.");
        return;
      }
      scheduleSave({ demographics: { gender: demographics.gender } });
      setStepIndex(3);
      return;
    }

    if (stepIndex === 3) {
      if (!demographics.stage) {
        setStepError("Please select your current stage to continue.");
        return;
      }
      scheduleSave({ demographics: { stage: demographics.stage } });
      setStepIndex(4);
    }
  };

  const handleSkipName = () => {
    setStepError(null);
    setDemographics((prev) => ({ ...prev, name: "" }));
    scheduleSave({ demographics: { name: null } });
    setStepIndex(1);
  };

  const handleAgeChange = (val) => {
    setStepError(null);
    const parsed = Number(val);
    if (Number.isInteger(parsed) && parsed >= 14 && parsed <= 45) {
      setDemographics((prev) => ({ ...prev, age: parsed }));
      scheduleSave({ demographics: { age: parsed } });
    }
  };

  const handleSelectProfileChoice = (field, value, nextStep) => {
    setStepError(null);
    clearAutoAdvance();
    setDemographics((prev) => ({ ...prev, [field]: value }));
    scheduleSave({ demographics: { [field]: value } });
    autoAdvanceTimerRef.current = setTimeout(() => {
      setStepIndex(nextStep);
    }, 180);
  };

  const handleSelectAsrsOption = (questionId, value) => {
    setStepError(null);
    clearAutoAdvance();

    const key = String(questionId);
    setAnswers((prev) => ({ ...prev, [key]: value }));

    if (questionId === ASRS_QUESTIONS.length) {
      scheduleSave({ answers: { [key]: value }, markCompleted: true });
      autoAdvanceTimerRef.current = setTimeout(() => {
        flushSave({ answers: { [key]: value }, markCompleted: true });
        setScreen("results");
      }, 220);
    } else {
      scheduleSave({ answers: { [key]: value } });
      autoAdvanceTimerRef.current = setTimeout(() => {
        setStepIndex((prev) => Math.min(TOTAL_STEPS - 1, prev + 1));
      }, 180);
    }
  };

  const handleNextAsrs = () => {
    const question = ASRS_QUESTIONS[stepIndex - PROFILE_STEPS_COUNT];
    if (answers[String(question.id)] === undefined) {
      setStepError(
        preferredLanguage === "hi"
          ? "आगे बढ़ने के लिए कृपया 5 में से कोई एक विकल्प चुनें।"
          : "Please choose one of the 5 options to continue."
      );
      return;
    }
    if (question.id === ASRS_QUESTIONS.length) {
      flushSave({ markCompleted: true });
      setScreen("results");
    } else {
      setStepIndex((prev) => Math.min(TOTAL_STEPS - 1, prev + 1));
    }
  };

  const progressPercent =
    screen === "welcome"
      ? 0
      : screen === "results"
        ? 100
        : Math.round(((stepIndex + 1) / TOTAL_STEPS) * 100);

  const activeQuestion =
    stepIndex >= PROFILE_STEPS_COUNT
      ? ASRS_QUESTIONS[stepIndex - PROFILE_STEPS_COUNT]
      : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-1 flex-col justify-center py-1">
        {screen === "questions" && (
          <ScreenerProgress
            currentStep={stepIndex + 1}
            totalSteps={TOTAL_STEPS}
            progressPercent={progressPercent}
            saveStatus={saveStatus}
          />
        )}

        {screen === "welcome" && (
          <WelcomeCard
            onStart={handleStartCheck}
            isStarting={isStarting}
            error={startError}
          />
        )}

        {screen === "questions" && (
          <Card key={stepIndex} className="animate-step-in">
            <CardContent>
              {stepIndex === 0 && (
                <NameStep
                  value={demographics.name}
                  onChange={(val) => {
                    setDemographics((prev) => ({ ...prev, name: val }));
                    scheduleSave({ demographics: { name: val.trim() || null } });
                  }}
                  onSkip={handleSkipName}
                  onNext={validateAndAdvanceProfile}
                />
              )}

              {stepIndex === 1 && (
                <AgeStep
                  value={demographics.age}
                  onChange={handleAgeChange}
                  onBack={handleBack}
                  onNext={validateAndAdvanceProfile}
                  error={stepError}
                />
              )}

              {stepIndex === 2 && (
                <GenderStep
                  value={demographics.gender}
                  onSelect={(val) =>
                    handleSelectProfileChoice("gender", val, 3)
                  }
                  onBack={handleBack}
                  onNext={validateAndAdvanceProfile}
                  error={stepError}
                />
              )}

              {stepIndex === 3 && (
                <StageStep
                  value={demographics.stage}
                  onSelect={(val) => handleSelectProfileChoice("stage", val, 4)}
                  onBack={handleBack}
                  onNext={validateAndAdvanceProfile}
                  error={stepError}
                />
              )}

              {activeQuestion && (
                <AsrsQuestionCard
                  question={activeQuestion}
                  selectedValue={answers[String(activeQuestion.id)]}
                  onSelect={(val) =>
                    handleSelectAsrsOption(activeQuestion.id, val)
                  }
                  onBack={handleBack}
                  onNext={handleNextAsrs}
                  error={stepError}
                  isLast={activeQuestion.id === ASRS_QUESTIONS.length}
                  preferredLanguage={preferredLanguage}
                  onLanguageChange={handleLanguageChange}
                />
              )}

              {saveStatus === "error" && saveError && (
                <Alert variant="destructive" className="mt-4 py-2.5 text-xs">
                  {saveError}
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {screen === "results" && (
          <ResultsView
            answers={answers}
            demographics={demographics}
            onRetake={handleStartCheck}
            isRestarting={isStarting}
            saveStatus={saveStatus}
            saveError={saveError}
          />
        )}
      </div>

      <footer className="mt-4 pb-1 text-center text-xs text-slate-400">
        WHO Adult ADHD Self-Report Scale (ASRS-v1.1)
      </footer>
    </main>
  );
}
