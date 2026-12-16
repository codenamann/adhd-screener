"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatTimestamp, STAGE_LABELS } from "@/lib/adminFormatters";
import { cn } from "@/lib/utils";
import ResponseInspectorModal from "./ResponseInspectorModal";

export default function ResponsesTab({ responses, onDatasetChanged }) {
  const [sourceFilter, setSourceFilter] = useState("all"); // "all" | "public" | "admin_offline"
  const [showRepeats, setShowRepeats] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAttemptId, setSelectedAttemptId] = useState(null);

  const filteredResponses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return responses.filter((r) => {
      if (!showRepeats && !r.isPrimaryForStudy) return false;
      if (sourceFilter !== "all" && r.entryOrigin !== sourceFilter) {
        return false;
      }
      if (!query) return true;

      const searchable = [
        r.offlineParticipantNumber,
        r.batchLabel,
        r.demographics?.name,
        r.ipThreadId,
        STAGE_LABELS[r.demographics?.stage],
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [responses, sourceFilter, showRepeats, searchQuery]);

  const selectedRecord = useMemo(
    () => responses.find((r) => r.attemptId === selectedAttemptId) || null,
    [responses, selectedAttemptId]
  );

  const repeatCount = useMemo(
    () => responses.filter((r) => !r.isPrimaryForStudy).length,
    [responses]
  );

  return (
    <div className="space-y-4">
      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All" },
            { id: "public", label: "Online" },
            { id: "admin_offline", label: "Offline" },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setSourceFilter(pill.id)}
              className={cn(
                "min-h-[38px] rounded-full px-4 text-xs font-semibold transition",
                sourceFilter === pill.id
                  ? "bg-[#1A73E8] text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {pill.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowRepeats((prev) => !prev)}
            aria-pressed={showRepeats}
            className={cn(
              "min-h-[38px] rounded-full border px-4 text-xs font-semibold transition",
              showRepeats
                ? "border-[#1A73E8]/30 bg-[#E8F0FE] text-[#1967D2]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            Show Repeats{repeatCount > 0 ? ` (${repeatCount})` : ""}
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, OFF-ID, batch..."
            className="min-h-[40px] rounded-full bg-white pl-9 text-xs"
          />
        </div>
      </div>

      {/* Unified Participant List */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          {filteredResponses.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No matching responses found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Participant / ID</TableHead>
                  <TableHead>Age &amp; Stage</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="pr-0">Date</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filteredResponses.map((r) => {
                  const isOffline = r.entryOrigin === "admin_offline";
                  const demo = r.demographics || {};
                  const primaryLabel = isOffline
                    ? r.offlineParticipantNumber
                    : demo.name || `Online #${r.attemptNumber ?? 1}`;
                  const subLabel = isOffline
                    ? r.batchLabel || (demo.name ? demo.name : null)
                    : r.ipThreadId
                      ? `Thread ${r.ipThreadId.slice(0, 8)}...`
                      : null;

                  return (
                    <TableRow
                      key={r.attemptId}
                      onClick={() => setSelectedAttemptId(r.attemptId)}
                      className="cursor-pointer"
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {primaryLabel}
                          </span>
                          {!r.isPrimaryForStudy && (
                            <Badge variant="outline" className="text-[10px]">
                              Repeat
                            </Badge>
                          )}
                        </div>
                        {subLabel && (
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {subLabel}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        {demo.age ?? "—"}y •{" "}
                        {STAGE_LABELS[demo.stage] || "—"}
                      </TableCell>

                      <TableCell>
                        <Badge variant={isOffline ? "secondary" : "default"}>
                          {isOffline ? "Offline" : "Online"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            r.scores?.isPartAPositive ? "warning" : "success"
                          }
                        >
                          {r.scores?.isPartAPositive
                            ? `Match 4+ (${r.scores?.partAShadedCount ?? 0}/6)`
                            : `Below <4 (${r.scores?.partAShadedCount ?? 0}/6)`}
                        </Badge>
                      </TableCell>

                      <TableCell className="pr-0 text-slate-500">
                        {formatTimestamp(r.completedAt || r.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ResponseInspectorModal
        record={selectedRecord}
        allResponses={responses}
        onClose={() => setSelectedAttemptId(null)}
        onSelectRecord={(att) => setSelectedAttemptId(att.attemptId)}
        onStatusChanged={async () => {
          if (onDatasetChanged) await onDatasetChanged();
        }}
      />
    </div>
  );
}

