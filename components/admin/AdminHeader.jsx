"use client";

import { Download, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminHeader({
  onRefresh,
  isRefreshing,
  onLogout,
  includeRepeats,
}) {
  const exportHref = includeRepeats
    ? "/api/admin/export?primaryOnly=false"
    : "/api/admin/export?primaryOnly=true";

  return (
    <Card className="mb-6">
      <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="text-xs font-medium text-[#1967D2]">
            Internal Research Portal
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            WHO ASRS-v1.1 Dataset &amp; Offline Entry
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="tonal"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <a
            href={exportHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1A73E8] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#1557B0] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            {includeRepeats ? "Export All CSV" : "Export Primary CSV"}
          </a>

          <Button variant="destructive" size="sm" onClick={onLogout}>
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
