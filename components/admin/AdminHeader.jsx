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
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToOverview}
            className="text-left transition hover:opacity-80"
          >
            <span className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Research Portal
            </span>
            <span className="ml-2 hidden text-xs font-medium text-slate-400 md:inline">
              WHO ASRS-v1.1
            </span>
          </button>

          <div className="sm:hidden">
            <Button
              variant="destructive"
              size="sm"
              onClick={onLogout}
              className="whitespace-nowrap px-3.5"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            size="sm"
            variant={isOfflineEntryActive ? "secondary" : "default"}
            onClick={onOpenOfflineEntry}
            className="w-full whitespace-nowrap px-3.5 sm:w-auto sm:px-4"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            Add Offline Entry
          </Button>

          <a
            href="/api/admin/export?primaryOnly=true"
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] sm:w-auto sm:px-4"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            Export Primary CSV
          </a>

          <div className="hidden sm:block">
            <Button
              variant="destructive"
              size="sm"
              onClick={onLogout}
              className="whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
