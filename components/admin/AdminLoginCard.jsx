"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4 py-10">
      <Card>
        <CardContent className="p-7 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1967D2]">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
              Research Portal Login
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to access study responses and offline entry.
            </p>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Passcode</Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  required
                  placeholder="Enter your passcode"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}

            <Button type="submit" disabled={isLoggingIn} className="w-full">
              {isLoggingIn ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-5 text-center text-xs text-slate-400">
        Authorized study investigators only
      </p>
    </main>
  );
}
