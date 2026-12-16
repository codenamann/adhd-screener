"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { areAllQuestionsAnswered, computeAsrsScores } from "@/lib/asrsScoring";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import OfflineAsrsGridCard from "./admin/offline/OfflineAsrsGridCard";
import OfflineDemographicsCard from "./admin/offline/OfflineDemographicsCard";

export default function OfflineEntryForm({ onEntrySaved }) {
  const [batchLabel, setBatchLabel] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [stage, setStage] = useState("");
  const [answers, setAnswers] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [lastSavedRecord, setLastSavedRecord] = useState(null);

  const liveScores = useMemo(() => computeAsrsScores(answers), [answers]);
  const allAnswered = useMemo(() => areAllQuestionsAnswered(answers), [answers]);

  const resetParticipantFields = () => {
    setName("");
    setAge("");
    setGender("");
    setStage("");
    setAnswers({});
    setErrorMsg(null);
  };

  const handleSelectAnswer = (qId, value) => {
    setErrorMsg(null);
    setAnswers((prev) => ({
      ...prev,
      [String(qId)]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLastSavedRecord(null);

    const parsedAge = Number(age);
    if (!age || !Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 60) {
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
    if (!allAnswered) {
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
            age: parsedAge,
            gender,
            stage,
          },
          answers,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMsg(data?.error || "Failed to save offline participant.");
        return;
      }

      setLastSavedRecord(data.record);
      resetParticipantFields();
      if (onEntrySaved) {
        onEntrySaved(data.record);
      }
    } catch {
      setErrorMsg("Network error while saving offline entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {lastSavedRecord && (
        <Alert
          variant="success"
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <span className="font-semibold">
                Saved {lastSavedRecord.offlineParticipantNumber}
              </span>
              {lastSavedRecord.batchLabel && (
                <Badge variant="outline" className="ml-2 text-emerald-800">
                  {lastSavedRecord.batchLabel}
                </Badge>
              )}
              <span className="ml-2 text-emerald-800">
                (Part A: {lastSavedRecord.scores?.partAShadedCount}/6, Total:{" "}
                {lastSavedRecord.scores?.totalNumericScore}/72)
              </span>
            </div>
          </div>
          <span className="text-xs text-emerald-700">
            Ready for next participant
          </span>
        </Alert>
      )}

      <OfflineDemographicsCard
        batchLabel={batchLabel}
        onBatchLabelChange={setBatchLabel}
        name={name}
        onNameChange={setName}
        age={age}
        onAgeChange={setAge}
        gender={gender}
        onGenderChange={setGender}
        stage={stage}
        onStageChange={setStage}
        onReset={resetParticipantFields}
      />

      <OfflineAsrsGridCard
        answers={answers}
        liveScores={liveScores}
        onSelectAnswer={handleSelectAnswer}
        errorMsg={errorMsg}
        isSubmitting={isSubmitting}
      />
    </form>
  );
}
