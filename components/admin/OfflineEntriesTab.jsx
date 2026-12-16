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

export default function OfflineEntriesTab({ offlineEntries }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        {offlineEntries.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No offline participant records logged yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Participant ID</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Demographics</TableHead>
                <TableHead>Part A</TableHead>
                <TableHead>Part B</TableHead>
                <TableHead>Inatt / Hyper</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="pr-0">Logged At</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {offlineEntries.map((entry) => (
                <TableRow key={entry.attemptId}>
                  <TableCell className="font-bold text-slate-900">
                    {entry.offlineParticipantNumber}
                  </TableCell>
                  <TableCell>
                    {entry.batchLabel ? (
                      <Badge variant="secondary">{entry.batchLabel}</Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    {formatDemographicsLine(entry.demographics)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        entry.scores?.isPartAPositive ? "warning" : "default"
                      }
                    >
                      {entry.scores?.partAShadedCount ?? 0}/6
                    </Badge>
                  </TableCell>
                  <TableCell>{entry.scores?.partBShadedCount ?? 0}/12</TableCell>
                  <TableCell>
                    {entry.scores?.inattentionScore ?? 0} /{" "}
                    {entry.scores?.hyperactivityScore ?? 0}
                  </TableCell>
                  <TableCell className="font-semibold text-slate-900">
                    {entry.scores?.totalNumericScore ?? 0}/72
                  </TableCell>
                  <TableCell className="pr-0 text-slate-500">
                    {formatTimestamp(entry.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

