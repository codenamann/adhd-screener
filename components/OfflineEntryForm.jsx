"use client";

import { useEffect, useRef, useState } from "react";
import { ASRS_QUESTIONS } from "@/lib/asrsQuestions";
import { areAllQuestionsAnswered } from "@/lib/asrsScoring";
import OfflineCompletionCard from "./admin/offline/OfflineCompletionCard";
import OfflineDemographicsCard from "./admin/offline/OfflineDemographicsCard";
import OfflineQuestionCard from "./admin/offline/OfflineQuestionCard";

export default function OfflineEntryForm({ onEntrySaved, onDone }) {
  // phase: "profile" | "questions" | "complete"
  const [phase, setPhase] = useState("profile");
  const [questionIndex, setQuestionIndex] = useState(0); // 0..17

  const [batchLabel, setBatchLabel] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [stage, setStage] = useState("");
  const [answers, setAnswers] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [savedRecord, setSavedRecord] = useState(null);

  const autoAdvanceTimerRef = useRef(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAutoAdvance(), []);

  const resetParticipantFields = () => {
    clearAutoAdvance();
    setName("");
    setAge("");
    setGender("");
    setStage("");
    setAnswers({});
    setQuestionIndex(0);
    setErrorMsg(null);
    setSavedRecord(null);
    setPhase("profile");
  };

  const handleStartQuestions = () => {
    setErrorMsg(null);
    const parsedAge = Number(age);
    if (
      !age ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 13 ||
      parsedAge > 60
    ) {
      setErrorMsg("Please enter a valid participant age between 13 and 60.");
      return;
    }
    if (!gender) {
      setErrorMsg("Please select the participant's gender.");
      return;
    }
    if (!stage) {
      setErrorMsg("Please select the participant's academic/work stage.");
      return;
    }

    setQuestionIndex(0);
    setPhase("questions");
  };

  const submitOfflineRecord = async (finalAnswers) => {
    if (isSubmitting) return;
    setErrorMsg(null);

    if (!areAllQuestionsAnswered(finalAnswers)) {
      setErrorMsg("Please complete all 18 ASRS-v1.1 items before saving.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/offline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchLabel: batchLabel.trim() || null,
          demographics: {
            name: name.trim() || null,
            age: Number(age),
            gender,
            stage,
          },
          answers: finalAnswers,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMsg(data?.error || "Failed to save offline participant.");
        return;
      }

      setSavedRecord(data.record);
      setPhase("complete");
      if (onEntrySaved) {
        onEntrySaved(data.record);
      }
    } catch {
      setErrorMsg("Network error while saving offline entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAnswer = (value) => {
    const activeQuestion = ASRS_QUESTIONS[questionIndex];
    if (!activeQuestion || isSubmitting) return;

    setErrorMsg(null);
    clearAutoAdvance();

    const updatedAnswers = {
      ...answers,
      [String(activeQuestion.id)]: value,
    };
    setAnswers(updatedAnswers);

    const isLast = questionIndex === ASRS_QUESTIONS.length - 1;
    if (isLast) {
      autoAdvanceTimerRef.current = setTimeout(() => {
        submitOfflineRecord(updatedAnswers);
      }, 180);
    } else {
      autoAdvanceTimerRef.current = setTimeout(() => {
        setQuestionIndex((prev) =>
          Math.min(ASRS_QUESTIONS.length - 1, prev + 1)
        );
      }, 180);
    }
  };

  const handleBackQuestion = () => {
    clearAutoAdvance();
    setErrorMsg(null);
    if (questionIndex === 0) {
      setPhase("profile");
      return;
    }
    setQuestionIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextQuestion = () => {
    const activeQuestion = ASRS_QUESTIONS[questionIndex];
    if (answers[String(activeQuestion.id)] === undefined) return;
    if (questionIndex === ASRS_QUESTIONS.length - 1) {
      submitOfflineRecord(answers);
    } else {
      setQuestionIndex((prev) =>
        Math.min(ASRS_QUESTIONS.length - 1, prev + 1)
      );
    }
  };

  const activeQuestion = ASRS_QUESTIONS[questionIndex];

  return (
    <div className="mx-auto w-full max-w-xl py-2">
      {phase === "profile" && (
        <OfflineDemographicsCard
          batchLabel={batchLabel}
          onBatchLabelChange={setBatchLabel}
          name={name}
          onNameChange={setName}
          age={age}
          onAgeChange={(val) => {
            setErrorMsg(null);
            setAge(val);
          }}
          gender={gender}
          onGenderChange={(val) => {
            setErrorMsg(null);
            setGender(val);
          }}
          stage={stage}
          onStageChange={(val) => {
            setErrorMsg(null);
            setStage(val);
          }}
          onReset={resetParticipantFields}
          onStartQuestions={handleStartQuestions}
          errorMsg={errorMsg}
        />
      )}

      {phase === "questions" && activeQuestion && (
        <OfflineQuestionCard
          question={activeQuestion}
          questionNumber={questionIndex + 1}
          totalQuestions={ASRS_QUESTIONS.length}
          selectedValue={answers[String(activeQuestion.id)]}
          onSelect={handleSelectAnswer}
          onBack={handleBackQuestion}
          onNext={handleNextQuestion}
          isSaving={isSubmitting}
          errorMsg={errorMsg}
          onReset={resetParticipantFields}
        />
      )}

      {phase === "complete" && savedRecord && (
        <OfflineCompletionCard
          savedRecord={savedRecord}
          onAddNext={resetParticipantFields}
          onDone={() => {
            resetParticipantFields();
            if (onDone) onDone();
          }}
        />
      )}
    </div>
  );
}
