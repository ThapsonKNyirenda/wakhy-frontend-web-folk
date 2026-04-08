"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { registerUser, deleteUser, toggleUserLock, updateUser, restoreUser } from "@/actions/user.actions";
import { User, UserRole, UserRegistration, UpdateUser } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import { UserPlus, Search, Edit2, Trash2, Lock, Unlock, ShieldAlert, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface UsersViewProps {
  initialUsers: User[];
  totalPages: number;
  currentPage: number;
  selectedRole: UserRole | "ALL";
  activeTab: "active" | "deleted";
  errorMessage?: string;
}

const formatRole = (role: UserRole) => role.charAt(0) + role.slice(1).toLowerCase();

export default function UsersView({
  initialUsers,
  totalPages,
  currentPage,
  selectedRole,
  activeTab,
  errorMessage,
}: UsersViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">(selectedRole);
  const [showPassword, setShowPassword] = useState(false);

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    kind: "delete" | "restore" | "lock" | "unlock";
    user: User;
  } | null>(null);

  const [formData, setFormData] = useState<UserRegistration>({
    username: "", password: "", firstName: "", lastName: "",
    email: "", phoneNumber: "", role: "WORKER" as UserRole,
  });

  useEffect(() => {
    setRoleFilter(selectedRole);
  }, [selectedRole]);

  useEffect(() => {
    if (activeTab === "deleted") {
      setSearchQuery("");
    }
  }, [activeTab]);

  const updateParams = (mutator: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);
    router.push(`/dashboard/users?${params.toString()}`);
  };

  useEffect(() => {
    if (activeTab === "deleted") {
      return;
    }

    const timeout = setTimeout(() => {
      const trimmed = searchQuery.trim();
      const currentQuery = searchParams.get("query") || "";

      if (trimmed === currentQuery) {
        return;
      }

      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("query", trimmed);
      else params.delete("query");
      params.set("page", "0");
      router.push(`/dashboard/users?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, activeTab, router]);

  const handlePageChange = (newPage: number) => {
    updateParams((params) => {
      params.set("page", newPage.toString());
    });
  };

  const handleTabChange = (nextTab: "active" | "deleted") => {
    updateParams((params) => {
      if (nextTab === "deleted") {
        params.set("tab", "deleted");
        params.delete("query");
        params.delete("role");
      } else {
        params.delete("tab");
      }
      params.set("page", "0");
    });
  };

  const handleRoleFilterChange = (nextRole: UserRole | "ALL") => {
    setRoleFilter(nextRole);
    updateParams((params) => {
      if (nextRole === "ALL") {
        params.delete("role");
      } else {
        params.set("role", nextRole);
      }
      params.set("page", "0");
      params.delete("tab");
    });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await registerUser(formData);
    if (result.success) {
      toast.success("User created successfully");
      setIsAddOpen(false);
      setFormData({ username: "", password: "", firstName: "", lastName: "", email: "", phoneNumber: "", role: "WORKER" });
      router.refresh();
    } else {
      toast.error(result.error || "Failed to create user");
    }
    setIsSubmitting(false);
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      role: user.role,
      password: "" // Keep empty unless changing
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setIsSubmitting(true);

    const updateData: UpdateUser = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      role: formData.role,
    };

    const result = await updateUser(selectedUser.id, updateData);
    if (result.success) {
      toast.success("User updated successfully");
      setIsEditOpen(false);
      setSelectedUser(null);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to update user");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (user: User) => {
    setPendingAction({
      kind: "delete",
      user,
    });
  };

  const handleRestore = async (user: User) => {
    setPendingAction({
      kind: "restore",
      user,
    });
  };

  const handleToggleLock = async (user: User) => {
    setPendingAction({
      kind: user.isAccountLocked ? "unlock" : "lock",
      user,
    });
  };

  const confirmAction = async () => {
    if (!pendingAction) return;

    setIsConfirming(true);

    if (pendingAction.kind === "delete" || pendingAction.kind === "restore") {
      const isDeleted = pendingAction.kind === "restore";
      const result = isDeleted ? await restoreUser(pendingAction.user.id) : await deleteUser(pendingAction.user.id);
      if (result.success) {
        toast.success(`User ${isDeleted ? "restored" : "deleted"} successfully.`);
        router.refresh();
      } else {
        toast.error(result.error || "Could not update this user.");
      }
    } else {
      const isCurrentlyLocked = pendingAction.kind === "unlock";
      const result = await toggleUserLock(pendingAction.user.id, isCurrentlyLocked);
      if (result.success) {
        toast.success(`User account ${pendingAction.kind}ed successfully.`);
        router.refresh();
      } else {
        toast.error(result.error || "Could not update account status.");
      }
    }

    setIsConfirming(false);
    setPendingAction(null);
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

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="page-title text-2xl tracking-tight">Users and access</h1>
            <p className="text-muted-foreground">Manage user accounts, security status, and role-based permissions.</p>
          </div>
          {activeTab === "active" && (
            <Button onClick={() => {
              setFormData({ username: "", password: "", firstName: "", lastName: "", email: "", phoneNumber: "", role: "WORKER" });
              setShowPassword(false);
              setIsAddOpen(true);
            }}>
              <UserPlus className="w-4 h-4 mr-2" /> Create user
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={activeTab === "active" ? "default" : "outline"}
            onClick={() => handleTabChange("active")}
          >
            Active users
          </Button>
          <Button
            variant={activeTab === "deleted" ? "default" : "outline"}
            onClick={() => handleTabChange("deleted")}
          >
            Deleted users
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={activeTab === "deleted" ? "Search is available in active users tab" : "Search by username or full name..."}
                  className="pl-9 bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={activeTab === "deleted"}
                />
              </div>

              <div className="w-full md:w-52">
                <Select
                  value={roleFilter}
                  onValueChange={(value) => handleRoleFilterChange(value as UserRole | "ALL")}
                  disabled={activeTab === "deleted"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All roles</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="MANAGER">Manager</SelectItem>
                    <SelectItem value="WORKER">Worker</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/10 text-muted-foreground">
                  <th className="h-12 px-4 text-left align-middle font-medium">User Details</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Contact</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Role</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                  <th className="h-12 px-4 text-right align-middle font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="h-24 text-center text-muted-foreground">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  initialUsers.map((user) => (
                    <tr key={user.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-xs">
                            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium">{user.fullName}</span>
                            <span className="text-xs text-muted-foreground">{user.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex flex-col">
                          <span>{user.email || "—"}</span>
                          <span className="text-xs text-muted-foreground">{user.phoneNumber || "—"}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <Badge variant={user.role === 'ADMIN' ? 'default' : user.role === 'MANAGER' ? 'secondary' : 'outline'}>
                          {formatRole(user.role)}
                        </Badge>
                      </td>
                      <td className="p-4 align-middle">
                        {user.isAccountLocked ? (
                          <Badge variant="destructive" className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none">
                            <Lock className="w-3 h-3 mr-1" /> Locked
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-none dark:text-emerald-400">
                            Active
                          </Badge>
                        )}
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-2">
                          {activeTab === "active" ? (
                            <>
                              <Button variant="ghost" size="icon" onClick={() => openEditModal(user)}>
                                <Edit2 className="w-4 h-4 text-muted-foreground" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleToggleLock(user)} title={user.isAccountLocked ? "Unlock" : "Lock"}>
                                {user.isAccountLocked ? <Unlock className="w-4 h-4 text-emerald-500" /> : <Lock className="w-4 h-4 text-amber-500" />}
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(user)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </>
                          ) : (
                            <Button variant="ghost" size="sm" onClick={() => handleRestore(user)}>
                              Restore
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t flex items-center justify-between text-sm text-muted-foreground bg-muted/10">
            <div>
              Showing page {currentPage + 1} of {totalPages || 1}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => handlePageChange(currentPage - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => handlePageChange(currentPage + 1)}>Next</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Add User Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account and assign their role.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" required value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" required value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" required value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="pr-10"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="absolute right-1 top-1 h-6 w-6"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={formData.phoneNumber} onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val as UserRole })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WORKER">Worker</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create user"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Edit User Profile</DialogTitle>
            <DialogDescription>
              Update profile fields and role assignment.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-firstName">First Name</Label>
                <Input id="edit-firstName" required value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-lastName">Last Name</Label>
                <Input id="edit-lastName" required value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone Number</Label>
                <Input id="edit-phone" value={formData.phoneNumber} onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-role">Role</Label>
              <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val as UserRole })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WORKER">Worker</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title={
          pendingAction?.kind === "delete"
            ? "Delete user account"
            : pendingAction?.kind === "restore"
              ? "Restore user account"
              : pendingAction?.kind === "lock"
                ? "Lock user account"
                : "Unlock user account"
        }
        description={
          pendingAction?.kind === "delete"
            ? "This account will be disabled and can be restored later by an administrator."
            : pendingAction?.kind === "restore"
              ? "This account will be restored and become available again in the system."
              : pendingAction?.kind === "lock"
                ? "The user will not be able to sign in until this account is unlocked."
                : "The user will regain access to sign in to the system."
        }
        confirmLabel={
          pendingAction?.kind === "delete"
            ? "Delete"
            : pendingAction?.kind === "restore"
              ? "Restore"
              : pendingAction?.kind === "lock"
                ? "Lock"
                : "Unlock"
        }
        destructive={pendingAction?.kind === "delete" || pendingAction?.kind === "lock"}
        isSubmitting={isConfirming}
        onConfirm={confirmAction}
      />

    </DashboardLayout>
  );
}
