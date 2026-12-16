"use client";

import { Download, LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminHeader({
  isOfflineEntryActive,
  onOpenOfflineEntry,
  onBackToOverview,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBackToOverview}
          className="text-left transition hover:opacity-80"
        >
          <span className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            Study Dataset
          </span>
          <span className="ml-2 hidden text-xs font-medium text-slate-400 sm:inline">
            WHO ASRS-v1.1
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={isOfflineEntryActive ? "secondary" : "default"}
            onClick={onOpenOfflineEntry}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Offline Entry
          </Button>

          <a
            href="/api/admin/export?primaryOnly=true"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Primary CSV
          </a>

          <Button variant="ghost" size="sm" onClick={onLogout}>
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
