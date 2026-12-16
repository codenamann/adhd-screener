"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatTimestamp, STAGE_LABELS } from "@/lib/adminFormatters";
import SummaryCards from "./SummaryCards";

export default function OverviewTab({
  summary,
  publicThreads,
  offlineEntries,
  onNavigateTab,
}) {
  return (
    <div className="space-y-6">
      <SummaryCards summary={summary} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Public IP Threads */}
        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Public IP Threads
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("threads")}
                className="text-xs font-semibold text-[#1A73E8] hover:underline"
              >
                View all
              </button>
            </div>

            {publicThreads.length === 0 ? (
              <p className="text-sm text-slate-500">
                No public submissions recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {publicThreads.slice(0, 4).map((thread) => (
                  <div
                    key={thread.ipThreadId}
                    className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] px-4 py-3 ring-1 ring-slate-200/60"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        Thread {thread.ipThreadId.slice(0, 12)}...
                      </div>
                      <div className="text-xs text-slate-500">
                        {thread.attemptCount} attempt(s) • Last seen{" "}
                        {formatTimestamp(thread.lastSeenAt)}
                      </div>
                    </div>
                    <Badge>{thread.completedCount} completed</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Admin Offline Entries */}
        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Admin Offline Entries
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab("offline_list")}
                className="text-xs font-semibold text-[#1A73E8] hover:underline"
              >
                View all
              </button>
            </div>

            {offlineEntries.length === 0 ? (
              <p className="text-sm text-slate-500">
                No offline classroom entries recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {offlineEntries.slice(0, 4).map((entry) => (
                  <div
                    key={entry.attemptId}
                    className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] px-4 py-3 ring-1 ring-slate-200/60"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {entry.offlineParticipantNumber}
                        </span>
                        {entry.batchLabel && (
                          <Badge variant="outline" className="text-[11px]">
                            {entry.batchLabel}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        Age {entry.demographics?.age ?? "—"} •{" "}
                        {STAGE_LABELS[entry.demographics?.stage] || "—"}
                      </div>
                    </div>
                    <Badge
                      variant={
                        entry.scores?.isPartAPositive ? "warning" : "success"
                      }
                    >
                      Part A: {entry.scores?.partAShadedCount ?? 0}/6
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

