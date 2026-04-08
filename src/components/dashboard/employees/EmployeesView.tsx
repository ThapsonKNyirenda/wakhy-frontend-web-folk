"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { enlistEmployee, terminateEmployee, restoreEmployee, suspendEmployee, reactivateEmployee, updateEmployee } from "@/actions/employee.actions";
import { CreateEmployee, UpdateEmployee } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import { UserPlus, Search, Edit2, Trash2, Briefcase, Banknote, Mail, UserCheck, ShieldAlert, Pause, RotateCcw } from "lucide-react";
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

type EmploymentStatus = "ACTIVE" | "SUSPENDED" | "TERMINATED";

interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  nationalId: string;
  status?: EmploymentStatus;
  employmentStatus?: EmploymentStatus;
  jobTitle: string;
  salaryBandName: string;
  gender?: string;
  address?: string;
  dateOfBirth?: string;
  dateJoined?: string;
  jobId?: string;
  salaryBandId?: string;
}

interface EmployeesViewProps {
  initialEmployees: Employee[];
  totalPages: number;
  currentPage: number;
  jobs: { id: string; title: string }[];
  salaryBands: { id: string; name: string }[];
  errorMessage?: string;
}

export default function EmployeesView({ initialEmployees, totalPages, currentPage, jobs, salaryBands, errorMessage }: EmployeesViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: "terminate" | "restore" | "suspend" | "reactivate";
    employee: Employee;
  } | null>(null);

  const [form, setForm] = useState({
    employeeNumber: "",
    firstName: "", lastName: "", email: "", phoneNumber: "",
    nationalId: "", address: "", dateOfBirth: "", gender: "MALE",
    jobId: "", salaryBandId: "", dateJoined: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = searchQuery.trim();
      const currentQuery = searchParams.get("query") || "";

      if (trimmed === currentQuery) {
        return;
      }

      const params = new URLSearchParams(searchParams);
      if (trimmed) params.set("query", trimmed);
      else params.delete("query");
      params.set("page", "0");
      router.push(`/dashboard/employees?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const getJobLabel = (jobId: string) => jobs.find((job) => job.id === jobId)?.title;
  const getSalaryBandLabel = (bandId: string) => salaryBands.find((band) => band.id === bandId)?.name;

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/dashboard/employees?${params.toString()}`);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const optional = (value: string) => {
      const trimmed = value.trim();
      return trimmed ? trimmed : undefined;
    };

    const createData: CreateEmployee = {
      employeeNumber: optional(form.employeeNumber),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: optional(form.email),
      phoneNumber: optional(form.phoneNumber),
      address: optional(form.address),
      nationalId: optional(form.nationalId),
      jobId: optional(form.jobId),
      salaryBandId: optional(form.salaryBandId),
    };
    const result = await enlistEmployee(createData);
    if (result.success) {
      toast.success("Employee created successfully.");
      setIsAddOpen(false);
      setForm({
        employeeNumber: "",
        firstName: "", lastName: "", email: "", phoneNumber: "",
        nationalId: "", address: "", dateOfBirth: "", gender: "MALE",
        jobId: "", salaryBandId: "", dateJoined: new Date().toISOString().split('T')[0]
      });
      router.refresh();
    } else {
      toast.error(result.error || "Could not create employee.");
    }
    setIsSubmitting(false);
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmp(emp);
    setForm({
      employeeNumber: emp.employeeNumber || "",
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email || "",
      phoneNumber: emp.phoneNumber || "",
      nationalId: emp.nationalId,
      address: emp.address || "",
      dateOfBirth: emp.dateOfBirth || "",
      gender: emp.gender || "MALE",
      jobId: emp.jobId || "",
      salaryBandId: emp.salaryBandId || "",
      dateJoined: emp.dateJoined || ""
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    setIsSubmitting(true);

    const optional = (value: string) => {
      const trimmed = value.trim();
      return trimmed ? trimmed : undefined;
    };

    const updateData: UpdateEmployee = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: optional(form.email),
      phoneNumber: optional(form.phoneNumber),
      nationalId: optional(form.nationalId),
      address: optional(form.address),
      jobId: optional(form.jobId),
      salaryBandId: optional(form.salaryBandId)
    };

    const result = await updateEmployee(selectedEmp.id, updateData);
    if (result.success) {
      toast.success("Employee updated successfully.");
      setIsEditOpen(false);
      setSelectedEmp(null);
      router.refresh();
    } else {
      toast.error(result.error || "Could not update employee.");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (emp: Employee, isDeleted: boolean) => {
    setPendingAction({
      type: isDeleted ? "restore" : "terminate",
      employee: emp,
    });
  };

  const handleToggleStatus = async (emp: Employee) => {
    const currentStatus = emp.employmentStatus || emp.status || "ACTIVE";

    if (currentStatus === "TERMINATED") {
      toast.error("A terminated employee cannot be suspended or reactivated.");
      return;
    }
    setPendingAction({
      type: currentStatus === "ACTIVE" ? "suspend" : "reactivate",
      employee: emp,
    });
  };

  const confirmAction = async () => {
    if (!pendingAction) return;

    setIsConfirming(true);

    let result: { success: boolean; error?: string };
    if (pendingAction.type === "terminate") {
      result = await terminateEmployee(pendingAction.employee.id);
    } else if (pendingAction.type === "restore") {
      result = await restoreEmployee(pendingAction.employee.id);
    } else if (pendingAction.type === "suspend") {
      result = await suspendEmployee(pendingAction.employee.id);
    } else {
      result = await reactivateEmployee(pendingAction.employee.id);
    }

    if (result.success) {
      const successLabel =
        pendingAction.type === "terminate"
          ? "terminated"
          : pendingAction.type === "restore"
            ? "restored"
            : pendingAction.type === "suspend"
              ? "suspended"
              : "reactivated";
      toast.success(`Employee ${successLabel} successfully.`);
      router.refresh();
    } else {
      toast.error(result.error || "Could not update employee status.");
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
            <h1 className="page-title text-2xl tracking-tight">Employees</h1>
            <p className="text-muted-foreground">Manage employee records, assignments, and employment status.</p>
          </div>
          <Button onClick={() => {
            setForm({
              employeeNumber: "",
              firstName: "", lastName: "", email: "", phoneNumber: "",
              nationalId: "", address: "", dateOfBirth: "", gender: "MALE",
              jobId: "", salaryBandId: "", dateJoined: new Date().toISOString().split('T')[0]
            });
            setIsAddOpen(true);
          }}>
            <UserPlus className="w-4 h-4 mr-2" /> Create employee
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex gap-3 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by employee number or full name..."
                  className="pl-9 bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/10 text-muted-foreground">
                  <th className="h-12 px-4 text-left align-middle font-medium">Employee #</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Personal Details</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Designation</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                  <th className="h-12 px-4 text-right align-middle font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="h-24 text-center text-muted-foreground">
                      No employees found.
                    </td>
                  </tr>
                ) : (
                  initialEmployees.map((emp) => (
                    <tr key={emp.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      {(() => {
                        const currentStatus = emp.employmentStatus || emp.status || "ACTIVE";
                        return (
                          <>
                            <td className="p-4 align-middle">
                              <span className="font-mono text-primary font-medium">{emp.employeeNumber}</span>
                            </td>
                            <td className="p-4 align-middle">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-xs">
                                  {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-medium">{emp.fullName}</span>
                                  <span className="text-xs text-muted-foreground">{emp.email || "No email"}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 align-middle">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center text-xs">
                                  <Briefcase className="w-3 h-3 mr-1 text-muted-foreground" /> {emp.jobTitle}
                                </div>
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <Banknote className="w-3 h-3 mr-1" /> {emp.salaryBandName}
                                </div>
                              </div>
                            </td>
                            <td className="p-4 align-middle">
                              <Badge variant={currentStatus === 'ACTIVE' ? 'outline' : currentStatus === 'SUSPENDED' ? 'secondary' : 'destructive'}
                                className={currentStatus === 'ACTIVE' ? "bg-emerald-500/10 text-emerald-600 border-none" : currentStatus === 'SUSPENDED' ? "bg-amber-500/10 text-amber-600 border-none" : "border-none"}>
                                {currentStatus}
                              </Badge>
                            </td>
                            <td className="p-4 align-middle text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => openEditModal(emp)}>
                                  <Edit2 className="w-4 h-4 text-muted-foreground" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleToggleStatus(emp)} disabled={currentStatus === "TERMINATED"} title={currentStatus === "ACTIVE" ? "Suspend" : "Reactivate"}>
                                  {currentStatus === "ACTIVE" ? <Pause className="w-4 h-4 text-amber-500" /> : <RotateCcw className="w-4 h-4 text-emerald-500" />}
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(emp, currentStatus === 'TERMINATED')}>
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </td>
                          </>
                        );
                      })()}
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

      {/* Add Employee Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-175 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Enlist New Employee</DialogTitle>
            <DialogDescription>
              Enter the details to create a new employee record.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-medium text-sm text-primary border-b pb-2">
                  <UserCheck className="w-4 h-4" /> Personal Data
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeNumber">Employee Number</Label>
                  <Input
                    id="employeeNumber"
                    value={form.employeeNumber}
                    onChange={e => setForm({ ...form, employeeNumber: e.target.value })}
                    placeholder="Enter employee number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" required minLength={2} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" required minLength={2} value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationalId">National ID</Label>
                  <Input id="nationalId" required value={form.nationalId} onChange={e => setForm({ ...form, nationalId: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input id="dob" type="date" required value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={form.gender} onValueChange={(val) => setForm({ ...form, gender: val || "" })}>
                    <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Contact & Assignment */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-medium text-sm text-primary border-b pb-2">
                  <Mail className="w-4 h-4" /> Contact & Role
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobId">Job Role</Label>
                  <Select value={form.jobId} onValueChange={(val) => setForm({ ...form, jobId: val || "" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Role">{form.jobId ? getJobLabel(form.jobId) : undefined}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {jobs.map(job => <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salaryBandId">Salary Band</Label>
                  <Select value={form.salaryBandId} onValueChange={(val) => setForm({ ...form, salaryBandId: val || "" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Band">{form.salaryBandId ? getSalaryBandLabel(form.salaryBandId) : undefined}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {salaryBands.map(band => <SelectItem key={band.id} value={band.id}>{band.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="joinedDate">Date Joined</Label>
                  <Input id="joinedDate" type="date" value={form.dateJoined} onChange={e => setForm({ ...form, dateJoined: e.target.value })} />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create employee"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-175 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Employee Record</DialogTitle>
            <DialogDescription>
              Modify the existing details for this employee. Status changes are handled separately.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-medium text-sm text-primary border-b pb-2">
                  <UserCheck className="w-4 h-4" /> Personal Data
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editFirstName">First Name</Label>
                  <Input id="editFirstName" required minLength={2} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editLastName">Last Name</Label>
                  <Input id="editLastName" required minLength={2} value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editNationalId">National ID</Label>
                  <Input id="editNationalId" required value={form.nationalId} onChange={e => setForm({ ...form, nationalId: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editGender">Gender</Label>
                  <Select value={form.gender} onValueChange={(val) => setForm({ ...form, gender: val || "" })}>
                    <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 font-medium text-sm text-primary border-b pb-2">
                  <Mail className="w-4 h-4" /> Contact & Role
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editEmail">Email</Label>
                  <Input id="editEmail" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editPhone">Phone</Label>
                  <Input id="editPhone" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editJobId">Job Role</Label>
                  <Select value={form.jobId} onValueChange={(val) => setForm({ ...form, jobId: val || "" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Role">{form.jobId ? getJobLabel(form.jobId) : undefined}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {jobs.map(job => <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editSalaryBandId">Salary Band</Label>
                  <Select value={form.salaryBandId} onValueChange={(val) => setForm({ ...form, salaryBandId: val || "" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Band">{form.salaryBandId ? getSalaryBandLabel(form.salaryBandId) : undefined}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {salaryBands.map(band => <SelectItem key={band.id} value={band.id}>{band.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <DialogFooter>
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
          pendingAction?.type === "terminate"
            ? "Terminate employee"
            : pendingAction?.type === "restore"
              ? "Restore employee"
              : pendingAction?.type === "suspend"
                ? "Suspend employee"
                : "Reactivate employee"
        }
        description={
          pendingAction?.type === "terminate"
            ? "This employee will be marked as terminated and removed from active operations."
            : pendingAction?.type === "restore"
              ? "This employee record will be restored and available in the workforce list again."
              : pendingAction?.type === "suspend"
                ? "This employee will be suspended until manually reactivated."
                : "This employee will be moved back to active status."
        }
        confirmLabel={
          pendingAction?.type === "terminate"
            ? "Terminate"
            : pendingAction?.type === "restore"
              ? "Restore"
              : pendingAction?.type === "suspend"
                ? "Suspend"
                : "Reactivate"
        }
        destructive={pendingAction?.type === "terminate" || pendingAction?.type === "suspend"}
        isSubmitting={isConfirming}
        onConfirm={confirmAction}
      />
    </DashboardLayout>
  );
}
