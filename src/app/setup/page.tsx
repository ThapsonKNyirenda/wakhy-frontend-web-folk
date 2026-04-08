"use client";

import React, { useState } from "react";
import { setupAction } from "@/actions/auth.actions";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  UserPlus,
  Lock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  BadgeCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function getSetupErrorMessage(error?: string) {
  const normalized = (error || "").toLowerCase();

  if (normalized.includes("already") || normalized.includes("exists")) {
    return "Setup has already been completed. Please sign in with an existing account.";
  }

  if (normalized.includes("validation") || normalized.includes("invalid")) {
    return "Some details are invalid. Review your entries and submit again.";
  }

  if (normalized.includes("unavailable") || normalized.includes("network")) {
    return "The backend service is currently unavailable. Please try again shortly.";
  }

  return error || "Setup could not be completed. Please try again.";
}

export default function SetupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await setupAction(formData);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 2000);
      } else {
        setError(getSetupErrorMessage(result.error));
      }
    } catch {
      setError("Unexpected setup error. Please retry in a moment.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="surface-panel max-w-lg space-y-4 p-10 text-center"
        >
          <div className="mb-2 inline-block rounded-full bg-emerald-500/10 p-4">
            <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          </div>
          <h1 className="page-title text-3xl">Setup complete</h1>
          <p className="text-muted-foreground">The initial administrator account is ready. Redirecting to the dashboard...</p>
          <p className="text-sm text-primary">Please wait</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-5xl">
        <Card className="overflow-hidden border-border/80 shadow-xl">
          <div className="grid md:grid-cols-[0.85fr_1.15fr]">
            <div className="relative overflow-hidden bg-linear-to-br from-primary via-primary/90 to-emerald-700 p-8 text-primary-foreground sm:p-10">
              <div className="absolute -top-16 -left-16 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
              <div className="absolute -bottom-20 -right-8 h-56 w-56 rounded-full bg-amber-300/25 blur-3xl" />

              <div className="relative z-10 space-y-6">
                <div className="inline-flex rounded-xl bg-white/10 p-3">
                  <ShieldAlert className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="page-title text-3xl leading-tight">First-time system setup</h1>
                  <p className="mt-3 text-sm leading-relaxed text-primary-foreground/85">
                    No administrator account was found. Create the initial account to activate your workspace.
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="rounded-lg bg-white/10 px-3 py-2">This account receives full administrative privileges.</div>
                  <div className="rounded-lg bg-white/10 px-3 py-2">Store credentials securely and rotate them regularly.</div>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <CardHeader className="px-0 pt-0">
                <CardTitle className="page-title text-2xl">Create administrator account</CardTitle>
                <CardDescription>All fields marked as required must be completed before continuing.</CardDescription>
              </CardHeader>

              <CardContent className="px-0 pb-0">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-4">
                      <p className="flex items-center gap-2 border-b pb-2 text-sm font-semibold text-primary">
                        <Lock className="h-4 w-4" /> Account credentials
                      </p>

                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          placeholder="admin"
                          required
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                          disabled={loading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="Create a strong password"
                          required
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="flex items-center gap-2 border-b pb-2 text-sm font-semibold text-primary">
                        <UserPlus className="h-4 w-4" /> Profile information
                      </p>

                      <div className="space-y-2">
                        <Label htmlFor="firstName">First name</Label>
                        <Input
                          id="firstName"
                          placeholder="Jane"
                          required
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          disabled={loading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last name</Label>
                        <Input
                          id="lastName"
                          placeholder="Doe"
                          required
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email address</Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="admin@company.com"
                          className="pl-9"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone number</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+260 ..."
                          className="pl-9"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <BadgeCheck className="h-4 w-4 text-primary" />
                      Setup note
                    </span>
                    <p className="mt-1">After setup, you will be signed in automatically and redirected to the dashboard.</p>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
                    <Button type="submit" disabled={loading} size="lg" className="min-w-48">
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating account...
                        </>
                      ) : (
                        <>
                          Complete setup
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
