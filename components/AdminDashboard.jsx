"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BarChart3, ListChecks, RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import OfflineEntryForm from "./OfflineEntryForm";
import AdminHeader from "./admin/AdminHeader";
import AdminLoginCard from "./admin/AdminLoginCard";
import OverviewTab from "./admin/OverviewTab";
import ResponsesTab from "./admin/ResponsesTab";

export default function AdminDashboard({ initialAuthenticated }) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // activeView: "overview" | "responses" | "offline_entry"
  const [activeView, setActiveView] = useState("overview");
  const [dataset, setDataset] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState(null);

  const loadDataset = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const response = await fetch("/api/admin/dataset", { cache: "no-store" });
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
  }, []);

  useEffect(() => {
    document.title = authenticated
      ? "Research Portal"
      : "Research Portal Login";
  }, [authenticated]);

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
  const responses = dataset?.responses || [];

  return (
    <div className="min-h-dvh">
      <AdminHeader
        isOfflineEntryActive={activeView === "offline_entry"}
        onOpenOfflineEntry={() => setActiveView("offline_entry")}
        onBackToOverview={() => setActiveView("overview")}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {activeView !== "offline_entry" ? (
          <div className="mb-6 flex items-center justify-between gap-2">
            <TabsList>
              <TabsTrigger
                active={activeView === "overview"}
                onClick={() => setActiveView("overview")}
              >
                <BarChart3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger
                active={activeView === "responses"}
                onClick={() => setActiveView("responses")}
              >
                <ListChecks className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                Responses ({summary ? summary.validSampleCount : responses.length})
              </TabsTrigger>
            </TabsList>

            <button
              type="button"
              onClick={loadDataset}
              disabled={isLoadingData}
              aria-label="Refresh dataset"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5 ${isLoadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        ) : (
          <div className="mb-4 flex justify-center">
            <div className="w-full max-w-xl">
              <button
                type="button"
                onClick={() => setActiveView("overview")}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dataset
              </button>
            </div>
          </div>
        )}

        {dataError && activeView !== "offline_entry" && (
          <Alert variant="destructive" className="mb-6 px-5 py-4">
            {dataError}
          </Alert>
        )}

        {activeView === "overview" && <OverviewTab summary={summary} />}

        {activeView === "responses" && (
          <ResponsesTab
            responses={responses}
            onDatasetChanged={loadDataset}
          />
        )}

        {activeView === "offline_entry" && (
          <OfflineEntryForm
            onEntrySaved={() => loadDataset()}
            onDone={() => setActiveView("overview")}
          />
        )}
      </main>
    </div>
  );
}
