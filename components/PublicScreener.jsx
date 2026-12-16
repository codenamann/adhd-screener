"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ASRS_QUESTIONS } from "@/lib/asrsQuestions";
import {
  clearActiveDraft,
  createClientAttemptId,
  loadActiveDraft,
  saveActiveDraft,
} from "@/lib/draftStorage";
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
  const [isHydrated, setIsHydrated] = useState(false);
  const [screen, setScreen] = useState("welcome"); // "welcome" | "questions" | "results"
  const [stepIndex, setStepIndex] = useState(0);

  const [attemptId, setAttemptId] = useState(null);
  const [demographics, setDemographics] = useState(INITIAL_DEMOGRAPHICS);
  const [answers, setAnswers] = useState({});

  const [stepError, setStepError] = useState(null);
  const [submitStatus, setSubmitStatus] = useState("idle"); // "idle" | "submitting" | "saved" | "error"
  const [submitError, setSubmitError] = useState(null);
  const [preferredLanguage, setPreferredLanguage] = useState("en");

  const autoAdvanceTimerRef = useRef(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAutoAdvance(), []);

  // Hydrate preferred language and any active in-progress draft from localStorage
  useEffect(() => {
    try {
      const savedLang = window.sessionStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLang === "en" || savedLang === "hi") {
        setPreferredLanguage(savedLang);
      }
    } catch {
      // Ignore storage access errors
    }

    const draft = loadActiveDraft();
    if (draft) {
      setAttemptId(draft.attemptId);
      setDemographics(draft.demographics);
      setAnswers(draft.answers);
      setStepIndex(draft.stepIndex);
      setScreen("questions");
    }

    setIsHydrated(true);
  }, []);

  // Auto-save in-progress draft locally on every step, profile, or answer change
  useEffect(() => {
    if (!isHydrated || screen !== "questions" || !attemptId) return;
    saveActiveDraft({
      attemptId,
      stepIndex,
      demographics,
      answers,
    });
  }, [isHydrated, screen, attemptId, stepIndex, demographics, answers]);

  const handleLanguageChange = (lang) => {
    const next = lang === "hi" ? "hi" : "en";
    setPreferredLanguage(next);
    try {
      window.sessionStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  const submitCompletedScreening = useCallback(
    async (payload) => {
      setSubmitStatus("submitting");
      setSubmitError(null);

      try {
        const response = await fetch("/api/screenings/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setSubmitStatus("error");
          setSubmitError(
            data?.error || "Unable to save your response to the research server."
          );
          return;
        }
        setSubmitStatus("saved");
      } catch {
        setSubmitStatus("error");
        setSubmitError("Network error while saving your completed check.");
      }
    },
    []
  );

  const handleStartCheck = () => {
    clearAutoAdvance();
    clearActiveDraft();
    const freshAttemptId = createClientAttemptId();
    setAttemptId(freshAttemptId);
    setDemographics(INITIAL_DEMOGRAPHICS);
    setAnswers({});
    setStepIndex(0);
    setStepError(null);
    setSubmitStatus("idle");
    setSubmitError(null);
    setScreen("questions");
  };

  const handleStartOver = () => {
    clearAutoAdvance();
    clearActiveDraft();
    setAttemptId(null);
    setDemographics(INITIAL_DEMOGRAPHICS);
    setAnswers({});
    setStepIndex(0);
    setStepError(null);
    setSubmitStatus("idle");
    setSubmitError(null);
    setScreen("welcome");
  };

  const handleBack = () => {
    clearAutoAdvance();
    setStepError(null);
    if (stepIndex === 0) {
      clearActiveDraft();
      setScreen("welcome");
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const validateAndAdvanceProfile = () => {
    setStepError(null);

    if (stepIndex === 0) {
      setStepIndex(1);
      return;
    }

    if (stepIndex === 1) {
      const parsedAge = Number(demographics.age);
      if (
        !Number.isInteger(parsedAge) ||
        parsedAge < 13 ||
        parsedAge > 60
      ) {
        setStepError("Please select a valid age between 13 and 60.");
        return;
      }
      setStepIndex(2);
      return;
    }

    if (stepIndex === 2) {
      if (!demographics.gender) {
        setStepError("Please select an option to continue.");
        return;
      }
      setStepIndex(3);
      return;
    }

    if (stepIndex === 3) {
      if (!demographics.stage) {
        setStepError("Please select your current stage to continue.");
        return;
      }
      setStepIndex(4);
    }
  };

  const handleSkipName = () => {
    setStepError(null);
    setDemographics((prev) => ({ ...prev, name: "" }));
    setStepIndex(1);
  };

  const handleAgeChange = (val) => {
    setStepError(null);
    const parsed = Number(val);
    if (Number.isInteger(parsed) && parsed >= 14 && parsed <= 45) {
      setDemographics((prev) => ({ ...prev, age: parsed }));
    }
  };

  const handleSelectProfileChoice = (field, value, nextStep) => {
    setStepError(null);
    clearAutoAdvance();
    setDemographics((prev) => ({ ...prev, [field]: value }));
    autoAdvanceTimerRef.current = setTimeout(() => {
      setStepIndex(nextStep);
    }, 180);
  };

  const completeAndSubmit = (finalAnswers) => {
    clearActiveDraft();
    setScreen("results");
    submitCompletedScreening({
      attemptId,
      demographics: {
        ...demographics,
        name: demographics.name.trim() || null,
      },
      answers: finalAnswers,
    });
  };

  const handleSelectAsrsOption = (questionId, value) => {
    setStepError(null);
    clearAutoAdvance();

    const key = String(questionId);
    const nextAnswers = { ...answers, [key]: value };
    setAnswers(nextAnswers);

    if (questionId === ASRS_QUESTIONS.length) {
      autoAdvanceTimerRef.current = setTimeout(() => {
        completeAndSubmit(nextAnswers);
      }, 200);
    } else {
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
      completeAndSubmit(answers);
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

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-4 sm:px-6 sm:py-6" />
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-1 flex-col justify-center py-1">
        {screen === "questions" && (
          <ScreenerProgress
            currentStep={stepIndex + 1}
            totalSteps={TOTAL_STEPS}
            progressPercent={progressPercent}
            onStartOver={handleStartOver}
          />
        )}

        {screen === "welcome" && (
          <WelcomeCard onStart={handleStartCheck} isStarting={false} />
        )}

        {screen === "questions" && (
          <Card key={stepIndex} className="animate-step-in">
            <CardContent>
              {stepIndex === 0 && (
                <NameStep
                  value={demographics.name}
                  onChange={(val) =>
                    setDemographics((prev) => ({ ...prev, name: val }))
                  }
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
            </CardContent>
          </Card>
        )}

        {screen === "results" && (
          <ResultsView
            answers={answers}
            demographics={demographics}
            onRetake={handleStartCheck}
            submitStatus={submitStatus}
            submitError={submitError}
            onRetrySubmit={() =>
              submitCompletedScreening({
                attemptId,
                demographics: {
                  ...demographics,
                  name: demographics.name.trim() || null,
                },
                answers,
              })
            }
          />
        )}
      </div>

      <footer className="mt-4 pb-1 text-center text-xs text-slate-400">
        WHO Adult ADHD Self-Report Scale (ASRS-v1.1)
      </footer>
    </main>
  );
}
