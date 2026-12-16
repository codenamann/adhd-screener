"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList, Network, Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import OfflineEntryForm from "./OfflineEntryForm";
import AdminHeader from "./admin/AdminHeader";
import AdminLoginCard from "./admin/AdminLoginCard";
import OfflineEntriesTab from "./admin/OfflineEntriesTab";
import OverviewTab from "./admin/OverviewTab";
import PublicThreadsTab from "./admin/PublicThreadsTab";

export default function AdminDashboard({ initialAuthenticated }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [includeRepeats, setIncludeRepeats] = useState(false);
  const [dataset, setDataset] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState(null);

  const loadDataset = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const response = await fetch(
        `/api/admin/dataset?includeRepeats=${includeRepeats}`,
        { cache: "no-store" }
      );
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setDataError(data?.error || "Unable to fetch research dataset.");
        return;
      }
      setDataset(data);
    } catch {
      setDataError("Network error while loading research dataset.");
    } finally {
      setIsLoadingData(false);
    }
  }, [includeRepeats]);

  useEffect(() => {
    if (authenticated) {
      loadDataset();
    }
  }, [authenticated, loadDataset]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAuthError(data?.error || "Invalid credentials.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setAuthError("Network error during login.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setDataset(null);
  };

  if (!authenticated) {
    return (
      <AdminLoginCard
        password={password}
        onPasswordChange={setPassword}
        onSubmit={handleLogin}
        isLoggingIn={isLoggingIn}
        error={authError}
      />
    );
  }

  const summary = dataset?.summary;
  const publicThreads = dataset?.publicThreads || [];
  const offlineEntries = dataset?.offlineEntries || [];

  const tabs = [
    { id: "overview", label: "Overview & Brackets", icon: Users },
    {
      id: "offline_entry",
      label: "Add Offline / Classroom Entry",
      icon: ClipboardList,
    },
    {
      id: "threads",
      label: `Public IP Threads (${publicThreads.length})`,
      icon: Network,
    },
    {
      id: "offline_list",
      label: `Offline Entries (${offlineEntries.length})`,
      icon: ClipboardList,
    },
  ];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-9">
      <AdminHeader
        onRefresh={loadDataset}
        isRefreshing={isLoadingData}
        onLogout={handleLogout}
        includeRepeats={includeRepeats}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger
                key={tab.id}
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <div
          role="group"
          aria-label="Research sample filter"
          className="inline-flex items-center rounded-full bg-white p-1 shadow-xs ring-1 ring-slate-200/80"
        >
          <button
            type="button"
            onClick={() => setIncludeRepeats(false)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              !includeRepeats
                ? "bg-[#1A73E8] text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Primary Only
          </button>
          <button
            type="button"
            onClick={() => setIncludeRepeats(true)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
              includeRepeats
                ? "bg-[#1A73E8] text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Include Repeats
          </button>
        </div>
      </div>

      {dataError && (
        <Alert variant="destructive" className="mb-6 px-5 py-4">
          {dataError}
        </Alert>
      )}

      {activeTab === "overview" && (
        <OverviewTab
          summary={summary}
          publicThreads={publicThreads}
          offlineEntries={offlineEntries}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === "offline_entry" && (
        <OfflineEntryForm onEntrySaved={() => loadDataset()} />
      )}

      {activeTab === "threads" && (
        <PublicThreadsTab publicThreads={publicThreads} />
      )}

      {activeTab === "offline_list" && (
        <OfflineEntriesTab offlineEntries={offlineEntries} />
      )}
    </main>
  );
}
