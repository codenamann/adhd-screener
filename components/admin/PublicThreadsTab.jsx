"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDemographicsLine, formatTimestamp } from "@/lib/adminFormatters";

export default function PublicThreadsTab({ publicThreads }) {
  if (publicThreads.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-slate-500">
          No public IP threads found yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {publicThreads.map((thread) => (
        <Card key={thread.ipThreadId}>
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-800">
                    ipThreadId: {thread.ipThreadId.slice(0, 16)}...
                  </span>
                  <Badge>{thread.attempts.length} attempt(s)</Badge>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  First seen: {formatTimestamp(thread.firstSeenAt)} • Last seen:{" "}
                  {formatTimestamp(thread.lastSeenAt)}
                </div>
              </div>
            </div>

            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Attempt</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Profile</TableHead>
                  <TableHead>Part A</TableHead>
                  <TableHead>Inatt / Hyper</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead className="pr-0">Updated</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {thread.attempts.map((att, idx) => {
                  const prev = idx > 0 ? thread.attempts[idx - 1] : null;
                  const prevTotal = prev?.scores?.totalNumericScore;
                  const currTotal = att.scores?.totalNumericScore;
                  const shift =
                    prev &&
                    att.status === "completed" &&
                    prev.status === "completed" &&
                    typeof prevTotal === "number" &&
                    typeof currTotal === "number"
                      ? currTotal - prevTotal
                      : null;

                  return (
                    <TableRow key={att.attemptId}>
                      <TableCell className="font-semibold text-slate-900">
                        #{att.attemptNumber ?? idx + 1}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            att.status === "completed" ? "success" : "secondary"
                          }
                        >
                          {att.status === "completed"
                            ? "Completed"
                            : `In progress (${att.scores?.answeredCount || 0}/18)`}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {formatDemographicsLine(att.demographics)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            att.scores?.isPartAPositive
                              ? "warning"
                              : "secondary"
                          }
                        >
                          {att.scores?.partAShadedCount ?? 0}/6
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {att.scores?.inattentionScore ?? 0} /{" "}
                        {att.scores?.hyperactivityScore ?? 0}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">
                        {currTotal ?? 0}/72
                        {shift !== null && (
                          <span
                            className={`ml-1.5 text-[11px] font-semibold ${
                              shift > 0
                                ? "text-amber-700"
                                : shift < 0
                                  ? "text-emerald-700"
                                  : "text-slate-400"
                            }`}
                          >
                            ({shift > 0 ? `+${shift}` : shift})
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="pr-0 text-slate-500">
                        {formatTimestamp(att.completedAt || att.updatedAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

