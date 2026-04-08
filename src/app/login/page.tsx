"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { loginAction } from "@/actions/auth.actions";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowRight,
    CircleCheck,
    Loader2,
    Lock,
    Mail,
    Scissors,
    ServerCrash,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoaderOverlay } from "@/components/ui/loaders";

function getLoginErrorMessage(error?: string) {
    const normalized = (error || "").toLowerCase();

    if (normalized.includes("invalid") || normalized.includes("credential")) {
        return "Sign-in failed. Check your username and password, then try again.";
    }

    if (normalized.includes("locked")) {
        return "Your account is locked. Contact an administrator to unlock your account.";
    }

    if (normalized.includes("expired") || normalized.includes("token")) {
        return "Your session has expired. Sign in again to continue.";
    }

    if (
        normalized.includes("network") ||
        normalized.includes("unavailable") ||
        normalized.includes("fetch failed") ||
        normalized.includes("econnrefused")
    ) {
        return "We could not reach the server. Verify connectivity and try again.";
    }

    return error || "We could not sign you in right now. Please try again.";
}

export default function LoginPage() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSetupNeeded, setIsSetupNeeded] = useState(false);
    const [formData, setFormData] = useState({ username: "", password: "" });

    useEffect(() => {
        if (isAuthenticated) {
            router.push("/dashboard");
        }
    }, [isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setIsSetupNeeded(false);

        try {
            const result = await loginAction({
                username: formData.username.trim(),
                password: formData.password,
            });

            if (result.success) {
                router.replace("/dashboard");
            } else {
                setError(getLoginErrorMessage(result.error));
                if ((result.error || "").toLowerCase().includes("setup")) {
                    setIsSetupNeeded(true);
                }
            }
        } catch {
            setError("An unexpected error occurred while signing in. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || isAuthenticated) {
        return <LoaderOverlay />;
    }

    return (
        <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
            <section className="relative hidden overflow-hidden bg-linear-to-br from-primary via-primary/95 to-emerald-700 p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
                <div className="absolute -left-20 top-12 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
                <div className="absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="rounded-xl border border-white/30 bg-white/10 p-2.5">
                        <Scissors className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-xl font-semibold tracking-tight">Wakhy Workspace</p>
                        <p className="text-sm text-primary-foreground/80">Tailoring operations platform</p>
                    </div>
                </div>

                <div className="relative z-10 max-w-xl space-y-7 py-10">
                    <h1 className="text-5xl font-semibold leading-tight tracking-tight">
                        Run people, payroll, and customers from one elegant control center.
                    </h1>
                    <p className="text-lg leading-relaxed text-primary-foreground/85">
                        Built for modern teams who need secure access, complete traceability, and a faster daily workflow.
                    </p>
                    <div className="grid gap-3 pt-2 text-sm">
                        <div className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2 backdrop-blur-sm">
                            <CircleCheck className="h-4 w-4 text-emerald-300" />
                            Real-time operations visibility
                        </div>
                        <div className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2 backdrop-blur-sm">
                            <ShieldCheck className="h-4 w-4 text-emerald-300" />
                            Security-first account control
                        </div>
                        <div className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2 backdrop-blur-sm">
                            <Sparkles className="h-4 w-4 text-amber-300" />
                            Fast, responsive admin workflow
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-sm text-primary-foreground/75">
                    &copy; {new Date().getFullYear()} Wakhy. All rights reserved.
                </p>
            </section>

            <section className="relative flex items-center justify-center p-6 sm:p-10">
                <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-primary/8 via-background to-background" />

                <Card className="relative z-10 w-full max-w-md border-border/70 shadow-xl">
                    <CardHeader className="space-y-3">
                        <div className="flex items-center gap-3 lg:hidden">
                            <div className="rounded-xl bg-primary/10 p-2 text-primary">
                                <Scissors className="h-5 w-5" />
                            </div>
                            <p className="font-semibold">Wakhy Workspace</p>
                        </div>
                        <CardTitle className="page-title text-3xl">Sign in</CardTitle>
                        <CardDescription>Enter your account credentials to continue to the dashboard.</CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="username"
                                        placeholder="Enter your username"
                                        required
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="h-11 pl-9"
                                        disabled={loading}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        required
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="h-11 pl-9"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                                        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                                            <ServerCrash className="h-4 w-4" />
                                            <AlertDescription>{error}</AlertDescription>
                                        </Alert>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Continue
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>

                            {isSetupNeeded && (
                                <Button type="button" variant="outline" className="h-11 w-full" onClick={() => router.push("/setup")}>
                                    Run first-time setup
                                </Button>
                            )}
                        </form>

                        <p className="mt-5 text-center text-sm text-muted-foreground">
                            If you cannot access your account, contact your system administrator.
                        </p>
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}
