"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2, X } from "lucide-react";
import { ASRS_OPTIONS, ASRS_QUESTIONS } from "@/lib/asrsQuestions";
import {
  formatTimestamp,
  GENDER_LABELS,
  STAGE_LABELS,
} from "@/lib/adminFormatters";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const OPTION_LABEL_BY_VAL = Object.fromEntries(
  ASRS_OPTIONS.map((o) => [o.value, o.label])
);

export default function ResponseInspectorModal({
  record,
  allResponses,
  onClose,
  onSelectRecord,
  onStatusChanged,
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  useEffect(() => {
    setUpdateError(null);
  }, [record?.attemptId]);

  useEffect(() => {
    if (!record) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const isOffline = record.entryOrigin === "admin_offline";
  const demo = record.demographics || {};
  const scores = record.scores || {};
  const answers = record.answers || {};

  const sameIpAttempts =
    !isOffline && record.ipThreadId
      ? allResponses
          .filter(
            (r) =>
              r.entryOrigin === "public" && r.ipThreadId === record.ipThreadId
          )
          .sort((a, b) => (a.attemptNumber || 0) - (b.attemptNumber || 0))
      : [];

  const handleTogglePrimary = async () => {
    setIsUpdating(true);
    setUpdateError(null);
    const nextValue = !record.isPrimaryForStudy;

    try {
      const response = await fetch(
        `/api/admin/records/${encodeURIComponent(record.attemptId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPrimaryForStudy: nextValue }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setUpdateError(data?.error || "Unable to update record status.");
        return;
      }
      if (onStatusChanged) {
        await onStatusChanged(record.attemptId, nextValue);
      }
    } catch {
      setUpdateError("Network error while updating record.");
    } finally {
      setIsUpdating(false);
    }
  };

  const titleLabel = isOffline
    ? record.offlineParticipantNumber || "Offline Entry"
    : demo.name || `Online #${record.attemptNumber ?? 1}`;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Participant response inspector"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isOffline ? "secondary" : "default"}>
                {isOffline ? "Offline" : "Online"}
              </Badge>
              <Badge variant={record.isPrimaryForStudy ? "success" : "outline"}>
                {record.isPrimaryForStudy
                  ? "Primary Sample"
                  : "Excluded / Repeat"}
              </Badge>
              {record.batchLabel && (
                <Badge variant="outline">{record.batchLabel}</Badge>
              )}
            </div>

            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {titleLabel}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {demo.age ?? "—"} yrs • {GENDER_LABELS[demo.gender] || "—"} •{" "}
              {STAGE_LABELS[demo.stage] || "—"} •{" "}
              {formatTimestamp(record.completedAt || record.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Score Snapshot & Duplicate Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] p-4 ring-1 ring-slate-200/70">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div>
                <div className="text-slate-400">Part A</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {scores.partAShadedCount ?? 0}/6{" "}
                  <span
                    className={
                      scores.isPartAPositive
                        ? "text-amber-700"
                        : "text-slate-500"
                    }
                  >
                    ({scores.isPartAPositive ? "Match 4+" : "Below <4"})
                  </span>
                </div>
              </div>
              <div>
                <div className="text-slate-400">Inattention</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {scores.inattentionScore ?? 0}/36
                </div>
              </div>
              <div>
                <div className="text-slate-400">Hyperactivity</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {scores.hyperactivityScore ?? 0}/36
                </div>
              </div>
              <div>
                <div className="text-slate-400">Total</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  {scores.totalNumericScore ?? 0}/72
                </div>
              </div>
            </div>

            <Button
              size="sm"
              variant={record.isPrimaryForStudy ? "destructive" : "secondary"}
              onClick={handleTogglePrimary}
              disabled={isUpdating}
            >
              {record.isPrimaryForStudy ? (
                <>
                  <Ban className="h-3.5 w-3.5" />
                  {isUpdating ? "Updating..." : "Exclude Duplicate"}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isUpdating ? "Updating..." : "Include as Primary"}
                </>
              )}
            </Button>
          </div>

          {updateError && <Alert variant="destructive">{updateError}</Alert>}

          {/* Repeat Runs from Same IP */}
          {sameIpAttempts.length > 1 && (
            <div className="rounded-2xl border border-slate-200/80 p-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Same-IP Thread ({sameIpAttempts.length} attempts)
                </span>
                <span className="font-mono text-slate-400">
                  {record.ipThreadId.slice(0, 12)}...
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sameIpAttempts.map((att) => {
                  const active = att.attemptId === record.attemptId;
                  return (
                    <button
                      key={att.attemptId}
                      type="button"
                      onClick={() => onSelectRecord(att)}
                      className={`rounded-xl border px-3 py-1.5 text-left text-xs transition ${
                        active
                          ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]"
                          : "border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="font-semibold">
                        #{att.attemptNumber ?? 1}
                      </span>{" "}
                      · Part A {att.scores?.partAShadedCount ?? 0}/6 ·{" "}
                      {att.isPrimaryForStudy ? "Primary" : "Repeat"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full 18 Answers */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              All 18 ASRS-v1.1 Responses
            </h3>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80">
              {ASRS_QUESTIONS.map((q) => {
                const val = answers[String(q.id)];
                const isShaded =
                  typeof val === "number" && val >= q.threshold;
                return (
                  <div
                    key={q.id}
                    className="flex items-start justify-between gap-4 px-4 py-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 inline-flex h-5 min-w-[24px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                          q.part === "A"
                            ? "bg-[#E8F0FE] text-[#1967D2]"
                            : "bg-[#F1F5F9] text-slate-600"
                        }`}
                      >
                        {q.id}
                      </span>
                      <span className="leading-relaxed text-slate-700">
                        {q.text}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${
                          isShaded
                            ? "bg-amber-50 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {OPTION_LABEL_BY_VAL[val] ?? "—"} ({val ?? "—"})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

