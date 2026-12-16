"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DEBOUNCE_DELAY_MS = 500;

/**
 * Client-side 500ms debounced persistence hook for `/api/screenings/save`.
 * Merges consecutive updates within the debounce window so no partial edit is lost.
 */
export function useDebouncedSave(attemptId) {
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle" | "saving" | "saved" | "error"
  const [saveError, setSaveError] = useState(null);

  const timerRef = useRef(null);
  const pendingPayloadRef = useRef({
    demographics: {},
    answers: {},
    markCompleted: false,
  });
  const activeAttemptRef = useRef(attemptId);

  useEffect(() => {
    activeAttemptRef.current = attemptId;
    if (!attemptId) {
      setSaveStatus("idle");
      setSaveError(null);
      pendingPayloadRef.current = {
        demographics: {},
        answers: {},
        markCompleted: false,
      };
    }
  }, [attemptId]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const executeSave = useCallback(async (targetAttemptId, payload) => {
    if (!targetAttemptId) return { ok: false };
    setSaveStatus("saving");
    setSaveError(null);

    try {
      const response = await fetch("/api/screenings/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: targetAttemptId,
          ...payload,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          data?.error ||
          (response.status === 429
            ? "Too many save requests. Please pause briefly."
            : "Could not save progress.");
        setSaveStatus("error");
        setSaveError(message);
        return { ok: false, status: response.status, error: message };
      }

      setSaveStatus("saved");
      return { ok: true, data };
    } catch {
      setSaveStatus("error");
      setSaveError("Network error while saving progress.");
      return { ok: false, error: "Network error while saving progress." };
    }
  }, []);

  const mergePending = useCallback((partial = {}) => {
    const prev = pendingPayloadRef.current;
    pendingPayloadRef.current = {
      demographics: {
        ...prev.demographics,
        ...(partial.demographics || {}),
      },
      answers: {
        ...prev.answers,
        ...(partial.answers || {}),
      },
      markCompleted: Boolean(prev.markCompleted || partial.markCompleted),
    };
  }, []);

  const scheduleSave = useCallback(
    (partialPayload) => {
      const currentAttemptId = activeAttemptRef.current;
      if (!currentAttemptId) return;

      mergePending(partialPayload);
      clearTimers();
      setSaveStatus("saving");

      timerRef.current = setTimeout(() => {
        const payloadToSend = pendingPayloadRef.current;
        pendingPayloadRef.current = {
          demographics: {},
          answers: {},
          markCompleted: false,
        };
        timerRef.current = null;
        executeSave(currentAttemptId, payloadToSend);
      }, DEBOUNCE_DELAY_MS);
    },
    [clearTimers, executeSave, mergePending]
  );

  const flushSave = useCallback(
    async (overridePartial = null) => {
      const currentAttemptId = activeAttemptRef.current;
      if (!currentAttemptId) return { ok: false };

      if (overridePartial) {
        mergePending(overridePartial);
      }

      clearTimers();
      const payloadToSend = pendingPayloadRef.current;
      pendingPayloadRef.current = {
        demographics: {},
        answers: {},
        markCompleted: false,
      };

      const hasContent =
        Object.keys(payloadToSend.demographics).length > 0 ||
        Object.keys(payloadToSend.answers).length > 0 ||
        payloadToSend.markCompleted;

      if (!hasContent) {
        return { ok: true };
      }

      return executeSave(currentAttemptId, payloadToSend);
    },
    [clearTimers, executeSave, mergePending]
  );

  return {
    saveStatus,
    saveError,
    scheduleSave,
    flushSave,
    clearTimers,
  };
}

