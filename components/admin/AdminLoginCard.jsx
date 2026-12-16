"use client";

import { Lock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginCard({
  password,
  onPasswordChange,
  onSubmit,
  isLoggingIn,
  error,
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <CardContent className="p-7 sm:p-9">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1967D2]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Research Portal Login
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Internal access for study investigators to log offline classroom
            participants, inspect IP threads, and export CSV data.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Admin Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                required
                placeholder="Enter ADMIN_PASSWORD"
              />
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}

            <Button type="submit" disabled={isLoggingIn} className="w-full">
              {isLoggingIn ? "Verifying..." : "Sign In to Research Portal"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

