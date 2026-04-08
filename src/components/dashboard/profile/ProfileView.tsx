"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/dashboard/layout";
import { changeOwnPassword, updateOwnProfile } from "@/actions/user.actions";
import { ChangePassword, UpdateUser, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert, UserCircle2, KeyRound } from "lucide-react";
import { toast } from "sonner";

interface ProfileViewProps {
    initialProfile: User | null;
    errorMessage?: string;
}

const emptyPasswordForm: ChangePassword = {
    currentPassword: "",
    newPassword: "",
};

export default function ProfileView({ initialProfile, errorMessage }: ProfileViewProps) {
    const [profileForm, setProfileForm] = useState<UpdateUser>({
        firstName: initialProfile?.firstName || "",
        lastName: initialProfile?.lastName || "",
        email: initialProfile?.email || "",
        phoneNumber: initialProfile?.phoneNumber || "",
    });

    const [passwordForm, setPasswordForm] = useState<ChangePassword>(emptyPasswordForm);
    const [isProfileSaving, setIsProfileSaving] = useState(false);
    const [isPasswordSaving, setIsPasswordSaving] = useState(false);

    const saveProfile = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsProfileSaving(true);

        const result = await updateOwnProfile(profileForm);

        if (result.success) {
            toast.success("Profile updated.");
        } else {
            toast.error(result.error || "Could not update your profile.");
        }

        setIsProfileSaving(false);
    };

    const savePassword = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsPasswordSaving(true);

        const result = await changeOwnPassword(passwordForm);

        if (result.success) {
            toast.success("Password updated.");
            setPasswordForm(emptyPasswordForm);
        } else {
            toast.error(result.error || "Could not change your password.");
        }

        setIsPasswordSaving(false);
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col space-y-6">
                {errorMessage && (
                    <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                )}

                <div>
                    <h1 className="page-title text-2xl tracking-tight">My profile</h1>
                    <p className="text-muted-foreground">
                        Update your account profile and secure your credentials.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <form onSubmit={saveProfile} className="rounded-xl border bg-card p-6 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <UserCircle2 className="h-4 w-4 text-primary" />
                            <h2 className="font-semibold">Profile details</h2>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="profile-first-name">First Name</Label>
                                <Input
                                    id="profile-first-name"
                                    required
                                    value={profileForm.firstName || ""}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, firstName: event.target.value }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="profile-last-name">Last Name</Label>
                                <Input
                                    id="profile-last-name"
                                    required
                                    value={profileForm.lastName || ""}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, lastName: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="profile-email">Email</Label>
                                <Input
                                    id="profile-email"
                                    type="email"
                                    required
                                    value={profileForm.email || ""}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, email: event.target.value }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="profile-phone">Phone Number</Label>
                                <Input
                                    id="profile-phone"
                                    value={profileForm.phoneNumber || ""}
                                    onChange={(event) =>
                                        setProfileForm((prev) => ({ ...prev, phoneNumber: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button type="submit" disabled={isProfileSaving || !initialProfile}>
                                {isProfileSaving ? "Saving..." : "Save profile"}
                            </Button>
                        </div>
                    </form>

                    <form onSubmit={savePassword} className="rounded-xl border bg-card p-6 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <KeyRound className="h-4 w-4 text-primary" />
                            <h2 className="font-semibold">Change password</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="current-password">Current Password</Label>
                                <Input
                                    id="current-password"
                                    type="password"
                                    required
                                    value={passwordForm.currentPassword}
                                    onChange={(event) =>
                                        setPasswordForm((prev) => ({
                                            ...prev,
                                            currentPassword: event.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="new-password">New Password</Label>
                                <Input
                                    id="new-password"
                                    type="password"
                                    required
                                    value={passwordForm.newPassword}
                                    onChange={(event) =>
                                        setPasswordForm((prev) => ({
                                            ...prev,
                                            newPassword: event.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button type="submit" disabled={isPasswordSaving || !initialProfile}>
                                {isPasswordSaving ? "Saving..." : "Change password"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
