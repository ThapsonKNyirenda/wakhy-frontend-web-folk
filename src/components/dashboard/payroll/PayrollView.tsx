"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    createEmployeeAdjustment,
    createPayrollRule,
    deleteEmployeeAdjustment,
    deletePayrollRule,
    updateEmployeeAdjustment,
    updatePayrollRule,
} from "@/actions/payroll.actions";
import {
    CreateEmployeeAdjustment,
    CreatePayrollRule,
    EmployeeAdjustment,
    PayrollComponentType,
    PayrollPreview,
    PayrollRule,
    PayrollValueType,
    UpdateEmployeeAdjustment,
    UpdatePayrollRule,
} from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    ShieldAlert,
    MinusCircle,
    PlusCircle,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";

type EmployeeOption = {
    id: string;
    fullName: string;
    employeeNumber: string;
};

interface PayrollViewProps {
    initialRules: PayrollRule[];
    rulesTotalPages: number;
    rulesCurrentPage: number;
    initialAdjustments: EmployeeAdjustment[];
    adjustmentsTotalPages: number;
    adjustmentsCurrentPage: number;
    employees: EmployeeOption[];
    selectedEmployeeId?: string;
    preview: PayrollPreview | null;
    activeTab: "rules" | "adjustments" | "preview";
    initialRulesQuery: string;
    initialAdjustmentsQuery: string;
    errorMessage?: string;
}

const componentTypeOptions: PayrollComponentType[] = ["ADDITION", "DEDUCTION"];
const valueTypeOptions: PayrollValueType[] = ["FIXED", "PERCENTAGE"];

const formatRuleValue = (valueType: PayrollValueType, value: number) => {
    if (valueType === "PERCENTAGE") {
        return `${Number(value || 0).toFixed(2)}%`;
    }

    return Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export default function PayrollView({
    initialRules,
    rulesTotalPages,
    rulesCurrentPage,
    initialAdjustments,
    adjustmentsTotalPages,
    adjustmentsCurrentPage,
    employees,
    selectedEmployeeId,
    preview,
    activeTab,
    initialRulesQuery,
    initialAdjustmentsQuery,
    errorMessage,
}: PayrollViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [rulesQuery, setRulesQuery] = useState(initialRulesQuery || "");
    const [adjustmentsQuery, setAdjustmentsQuery] = useState(
        initialAdjustmentsQuery || "",
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const [isRuleDialogOpen, setIsRuleDialogOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<PayrollRule | null>(null);
    const [pendingRuleDelete, setPendingRuleDelete] = useState<PayrollRule | null>(
        null,
    );

    const [isAdjustmentDialogOpen, setIsAdjustmentDialogOpen] = useState(false);
    const [editingAdjustment, setEditingAdjustment] =
        useState<EmployeeAdjustment | null>(null);
    const [pendingAdjustmentDelete, setPendingAdjustmentDelete] =
        useState<EmployeeAdjustment | null>(null);

    const [ruleForm, setRuleForm] = useState<CreatePayrollRule>({
        code: "",
        name: "",
        description: "",
        componentType: "DEDUCTION",
        valueType: "PERCENTAGE",
        value: 0,
        isActive: true,
    });

    const [adjustmentForm, setAdjustmentForm] = useState<CreateEmployeeAdjustment>({
        employeeId: selectedEmployeeId || "",
        name: "",
        description: "",
        componentType: "DEDUCTION",
        valueType: "PERCENTAGE",
        value: 0,
        isActive: true,
    });

    useEffect(() => {
        const timeout = setTimeout(() => {
            const trimmed = rulesQuery.trim();
            const currentQuery = searchParams.get("rulesQuery") || "";

            if (trimmed === currentQuery) return;

            const params = new URLSearchParams(searchParams.toString());
            if (trimmed) params.set("rulesQuery", trimmed);
            else params.delete("rulesQuery");
            params.set("rulesPage", "0");
            params.set("tab", "rules");

            router.push(`/dashboard/payroll?${params.toString()}`);
        }, 350);

        return () => clearTimeout(timeout);
    }, [rulesQuery, searchParams, router]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            const trimmed = adjustmentsQuery.trim();
            const currentQuery = searchParams.get("adjustmentsQuery") || "";

            if (trimmed === currentQuery) return;

            const params = new URLSearchParams(searchParams.toString());
            if (trimmed) params.set("adjustmentsQuery", trimmed);
            else params.delete("adjustmentsQuery");
            params.set("adjustmentsPage", "0");
            params.set("tab", "adjustments");

            router.push(`/dashboard/payroll?${params.toString()}`);
        }, 350);

        return () => clearTimeout(timeout);
    }, [adjustmentsQuery, searchParams, router]);

    const selectedEmployee = useMemo(
        () => employees.find((employee) => employee.id === selectedEmployeeId),
        [employees, selectedEmployeeId],
    );

    const setUrlParams = (mutator: (params: URLSearchParams) => void) => {
        const params = new URLSearchParams(searchParams.toString());
        mutator(params);
        router.push(`/dashboard/payroll?${params.toString()}`);
    };

    const handleTabChange = (value: string) => {
        if (value !== "rules" && value !== "adjustments" && value !== "preview") {
            return;
        }

        setUrlParams((params) => {
            params.set("tab", value);
        });
    };

    const handleRulesPageChange = (newPage: number) => {
        setUrlParams((params) => {
            params.set("rulesPage", String(newPage));
            params.set("tab", "rules");
        });
    };

    const handleAdjustmentsPageChange = (newPage: number) => {
        setUrlParams((params) => {
            params.set("adjustmentsPage", String(newPage));
            params.set("tab", "adjustments");
        });
    };

    const handleEmployeeFilterChange = (value: string | null) => {
        const selectedValue = value ?? "all";

        setUrlParams((params) => {
            if (!selectedValue || selectedValue === "all") {
                params.delete("employeeId");
            } else {
                params.set("employeeId", selectedValue);
            }
            params.set("adjustmentsPage", "0");
        });
    };

    const handlePreviewEmployeeChange = (value: string | null) => {
        if (!value) return;

        setUrlParams((params) => {
            params.set("tab", "preview");
            params.set("employeeId", value);
        });
    };

    const resetRuleForm = () => {
        setRuleForm({
            code: "",
            name: "",
            description: "",
            componentType: "DEDUCTION",
            valueType: "PERCENTAGE",
            value: 0,
            isActive: true,
        });
    };

    const resetAdjustmentForm = () => {
        setAdjustmentForm({
            employeeId: selectedEmployeeId || "",
            name: "",
            description: "",
            componentType: "DEDUCTION",
            valueType: "PERCENTAGE",
            value: 0,
            isActive: true,
        });
    };

    const openCreateRuleDialog = () => {
        setEditingRule(null);
        resetRuleForm();
        setIsRuleDialogOpen(true);
    };

    const openEditRuleDialog = (rule: PayrollRule) => {
        setEditingRule(rule);
        setRuleForm({
            code: rule.code,
            name: rule.name,
            description: rule.description || "",
            componentType: rule.componentType,
            valueType: rule.valueType,
            value: Number(rule.value || 0),
            isActive: rule.isActive,
        });
        setIsRuleDialogOpen(true);
    };

    const openCreateAdjustmentDialog = () => {
        setEditingAdjustment(null);
        resetAdjustmentForm();
        setIsAdjustmentDialogOpen(true);
    };

    const openEditAdjustmentDialog = (adjustment: EmployeeAdjustment) => {
        setEditingAdjustment(adjustment);
        setAdjustmentForm({
            employeeId: adjustment.employeeId,
            name: adjustment.name,
            description: adjustment.description || "",
            componentType: adjustment.componentType,
            valueType: adjustment.valueType,
            value: Number(adjustment.value || 0),
            isActive: adjustment.isActive,
        });
        setIsAdjustmentDialogOpen(true);
    };

    const handleRuleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const payload = {
            ...ruleForm,
            code: ruleForm.code.trim(),
            name: ruleForm.name.trim(),
            value: Number(ruleForm.value || 0),
        };

        const result = editingRule
            ? await updatePayrollRule(editingRule.id, payload as UpdatePayrollRule)
            : await createPayrollRule(payload);

        if (result.success) {
            toast.success(
                editingRule
                    ? "Payroll rule updated successfully."
                    : "Payroll rule created successfully.",
            );
            setIsRuleDialogOpen(false);
            setEditingRule(null);
            resetRuleForm();
            router.refresh();
        } else {
            toast.error(result.error || "Could not save payroll rule.");
        }

        setIsSubmitting(false);
    };

    const handleAdjustmentSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const payload = {
            ...adjustmentForm,
            name: adjustmentForm.name.trim(),
            value: Number(adjustmentForm.value || 0),
        };

        const result = editingAdjustment
            ? await updateEmployeeAdjustment(
                editingAdjustment.id,
                payload as UpdateEmployeeAdjustment,
            )
            : await createEmployeeAdjustment(payload);

        if (result.success) {
            toast.success(
                editingAdjustment
                    ? "Employee adjustment updated successfully."
                    : "Employee adjustment created successfully.",
            );
            setIsAdjustmentDialogOpen(false);
            setEditingAdjustment(null);
            resetAdjustmentForm();
            router.refresh();
        } else {
            toast.error(result.error || "Could not save employee adjustment.");
        }

        setIsSubmitting(false);
    };

    const confirmRuleDelete = async () => {
        if (!pendingRuleDelete) return;

        setIsConfirming(true);
        const result = await deletePayrollRule(pendingRuleDelete.id);

        if (result.success) {
            toast.success("Payroll rule deleted successfully.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not delete payroll rule.");
        }

        setIsConfirming(false);
        setPendingRuleDelete(null);
    };

    const confirmAdjustmentDelete = async () => {
        if (!pendingAdjustmentDelete) return;

        setIsConfirming(true);
        const result = await deleteEmployeeAdjustment(pendingAdjustmentDelete.id);

        if (result.success) {
            toast.success("Employee adjustment deleted successfully.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not delete employee adjustment.");
        }

        setIsConfirming(false);
        setPendingAdjustmentDelete(null);
    };

    const currencyFormatter = useMemo(() => {
        const currency = preview?.currency || "USD";
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
        });
    }, [preview?.currency]);

    return (
        <DashboardLayout>
            <div className="flex flex-col space-y-6">
                {errorMessage && (
                    <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-2">
                    <h1 className="page-title text-2xl tracking-tight">Payroll management</h1>
                    <p className="text-muted-foreground">
                        Configure global rates, apply employee-level adjustments, and preview net pay before processing payroll.
                    </p>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                    <TabsList>
                        <TabsTrigger value="rules">Rates and taxes</TabsTrigger>
                        <TabsTrigger value="adjustments">Employee deductions</TabsTrigger>
                        <TabsTrigger value="preview">Net pay preview</TabsTrigger>
                    </TabsList>

                    <TabsContent value="rules" className="space-y-4">
                        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
                            <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                                <div className="relative w-full max-w-md">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search payroll rules by code or name..."
                                        className="pl-9 bg-background"
                                        value={rulesQuery}
                                        onChange={(event) => setRulesQuery(event.target.value)}
                                    />
                                </div>

                                <Button onClick={openCreateRuleDialog}>
                                    <Plus className="w-4 h-4 mr-2" /> Add rule
                                </Button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b bg-muted/10 text-muted-foreground">
                                            <th className="h-12 px-4 text-left align-middle font-medium">Code</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Name</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Type</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Value</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                                            <th className="h-12 px-4 text-right align-middle font-medium">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {initialRules.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="h-24 text-center text-muted-foreground">
                                                    No payroll rules found.
                                                </td>
                                            </tr>
                                        ) : (
                                            initialRules.map((rule) => (
                                                <tr key={rule.id} className="border-b hover:bg-muted/50">
                                                    <td className="p-4 align-middle font-mono text-xs">{rule.code}</td>
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">{rule.name}</div>
                                                        <div className="text-xs text-muted-foreground line-clamp-1">
                                                            {rule.description || "No description"}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${rule.componentType === "ADDITION"
                                                                    ? "bg-emerald-100 text-emerald-700"
                                                                    : "bg-rose-100 text-rose-700"
                                                                }`}
                                                        >
                                                            {rule.componentType}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">
                                                            {formatRuleValue(rule.valueType, Number(rule.value || 0))}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">{rule.valueType}</div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${rule.isActive
                                                                    ? "bg-blue-100 text-blue-700"
                                                                    : "bg-slate-200 text-slate-700"
                                                                }`}
                                                        >
                                                            {rule.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => openEditRuleDialog(rule)}
                                                            >
                                                                <Edit2 className="w-4 h-4 text-muted-foreground" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => setPendingRuleDelete(rule)}
                                                            >
                                                                <Trash2 className="w-4 h-4 text-destructive" />
                                                            </Button>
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
                                    Showing page {rulesCurrentPage + 1} of {rulesTotalPages || 1}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={rulesCurrentPage === 0}
                                        onClick={() => handleRulesPageChange(rulesCurrentPage - 1)}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={rulesCurrentPage >= rulesTotalPages - 1}
                                        onClick={() => handleRulesPageChange(rulesCurrentPage + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="adjustments" className="space-y-4">
                        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
                            <div className="p-4 border-b bg-muted/20 flex flex-col gap-3">
                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px_auto] lg:items-center">
                                    <div className="relative w-full">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search adjustments by name..."
                                            className="pl-9 bg-background"
                                            value={adjustmentsQuery}
                                            onChange={(event) => setAdjustmentsQuery(event.target.value)}
                                        />
                                    </div>

                                    <Select
                                        value={selectedEmployeeId || "all"}
                                        onValueChange={handleEmployeeFilterChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Filter by employee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All employees</SelectItem>
                                            {employees.map((employee) => (
                                                <SelectItem key={employee.id} value={employee.id}>
                                                    {employee.fullName} ({employee.employeeNumber})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button onClick={openCreateAdjustmentDialog}>
                                        <Plus className="w-4 h-4 mr-2" /> Add adjustment
                                    </Button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b bg-muted/10 text-muted-foreground">
                                            <th className="h-12 px-4 text-left align-middle font-medium">Employee</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Adjustment</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Type</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Value</th>
                                            <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
                                            <th className="h-12 px-4 text-right align-middle font-medium">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {initialAdjustments.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="h-24 text-center text-muted-foreground">
                                                    No employee adjustments found.
                                                </td>
                                            </tr>
                                        ) : (
                                            initialAdjustments.map((adjustment) => (
                                                <tr key={adjustment.id} className="border-b hover:bg-muted/50">
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">{adjustment.employeeName}</div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">{adjustment.name}</div>
                                                        <div className="text-xs text-muted-foreground line-clamp-1">
                                                            {adjustment.description || "No description"}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${adjustment.componentType === "ADDITION"
                                                                    ? "bg-emerald-100 text-emerald-700"
                                                                    : "bg-rose-100 text-rose-700"
                                                                }`}
                                                        >
                                                            {adjustment.componentType}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <div className="font-medium">
                                                            {formatRuleValue(
                                                                adjustment.valueType,
                                                                Number(adjustment.value || 0),
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {adjustment.valueType}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 align-middle">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${adjustment.isActive
                                                                    ? "bg-blue-100 text-blue-700"
                                                                    : "bg-slate-200 text-slate-700"
                                                                }`}
                                                        >
                                                            {adjustment.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 align-middle text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => openEditAdjustmentDialog(adjustment)}
                                                            >
                                                                <Edit2 className="w-4 h-4 text-muted-foreground" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => setPendingAdjustmentDelete(adjustment)}
                                                            >
                                                                <Trash2 className="w-4 h-4 text-destructive" />
                                                            </Button>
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
                                    Showing page {adjustmentsCurrentPage + 1} of {adjustmentsTotalPages || 1}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={adjustmentsCurrentPage === 0}
                                        onClick={() =>
                                            handleAdjustmentsPageChange(adjustmentsCurrentPage - 1)
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={adjustmentsCurrentPage >= adjustmentsTotalPages - 1}
                                        onClick={() =>
                                            handleAdjustmentsPageChange(adjustmentsCurrentPage + 1)
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="preview" className="space-y-4">
                        <div className="bg-card border rounded-xl p-4 sm:p-6 space-y-5 shadow-sm">
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-[340px_auto] md:items-end">
                                <div className="space-y-2">
                                    <Label htmlFor="previewEmployee">Select employee</Label>
                                    <Select
                                        value={selectedEmployeeId || ""}
                                        onValueChange={handlePreviewEmployeeChange}
                                    >
                                        <SelectTrigger id="previewEmployee">
                                            <SelectValue placeholder="Choose an employee to preview" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {employees.map((employee) => (
                                                <SelectItem key={employee.id} value={employee.id}>
                                                    {employee.fullName} ({employee.employeeNumber})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {selectedEmployee && (
                                    <p className="text-sm text-muted-foreground">
                                        Preview generated for {selectedEmployee.fullName} ({selectedEmployee.employeeNumber}).
                                    </p>
                                )}
                            </div>

                            {!selectedEmployeeId ? (
                                <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                                    Select an employee to calculate gross pay, additions, deductions, and net pay.
                                </div>
                            ) : !preview ? (
                                <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                                    Payroll preview is not available for this employee yet.
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                                        <div className="rounded-xl border bg-muted/15 p-4">
                                            <p className="text-xs uppercase tracking-wide text-muted-foreground">Gross salary</p>
                                            <p className="mt-1 text-xl font-semibold">
                                                {currencyFormatter.format(Number(preview.grossSalary || 0))}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border bg-emerald-50 p-4">
                                            <p className="text-xs uppercase tracking-wide text-emerald-700">Total additions</p>
                                            <p className="mt-1 text-xl font-semibold text-emerald-700">
                                                {currencyFormatter.format(Number(preview.totalAdditions || 0))}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border bg-rose-50 p-4">
                                            <p className="text-xs uppercase tracking-wide text-rose-700">Total deductions</p>
                                            <p className="mt-1 text-xl font-semibold text-rose-700">
                                                {currencyFormatter.format(Number(preview.totalDeductions || 0))}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border bg-blue-50 p-4">
                                            <p className="text-xs uppercase tracking-wide text-blue-700">Net pay</p>
                                            <p className="mt-1 text-xl font-semibold text-blue-700">
                                                {currencyFormatter.format(Number(preview.netPay || 0))}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                        <div className="rounded-xl border overflow-hidden">
                                            <div className="flex items-center gap-2 border-b bg-emerald-50 px-4 py-3">
                                                <PlusCircle className="h-4 w-4 text-emerald-700" />
                                                <p className="text-sm font-medium text-emerald-700">Additions</p>
                                            </div>
                                            <div className="max-h-72 overflow-auto">
                                                {preview.additions.length === 0 ? (
                                                    <p className="p-4 text-sm text-muted-foreground">No additions configured.</p>
                                                ) : (
                                                    <table className="w-full text-sm">
                                                        <tbody>
                                                            {preview.additions.map((item, index) => (
                                                                <tr key={`${item.source}-${index}`} className="border-b">
                                                                    <td className="p-3 align-middle">{item.source}</td>
                                                                    <td className="p-3 align-middle text-right font-medium text-emerald-700">
                                                                        {currencyFormatter.format(Number(item.amount || 0))}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                )}
                                            </div>
                                        </div>

                                        <div className="rounded-xl border overflow-hidden">
                                            <div className="flex items-center gap-2 border-b bg-rose-50 px-4 py-3">
                                                <MinusCircle className="h-4 w-4 text-rose-700" />
                                                <p className="text-sm font-medium text-rose-700">Deductions</p>
                                            </div>
                                            <div className="max-h-72 overflow-auto">
                                                {preview.deductions.length === 0 ? (
                                                    <p className="p-4 text-sm text-muted-foreground">No deductions configured.</p>
                                                ) : (
                                                    <table className="w-full text-sm">
                                                        <tbody>
                                                            {preview.deductions.map((item, index) => (
                                                                <tr key={`${item.source}-${index}`} className="border-b">
                                                                    <td className="p-3 align-middle">{item.source}</td>
                                                                    <td className="p-3 align-middle text-right font-medium text-rose-700">
                                                                        {currencyFormatter.format(Number(item.amount || 0))}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border bg-muted/15 p-4 text-sm text-muted-foreground">
                                        Salary band: <span className="font-medium text-foreground">{preview.salaryBandName}</span> ({preview.currency})
                                    </div>
                                </>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <Dialog open={isRuleDialogOpen} onOpenChange={setIsRuleDialogOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingRule ? "Edit payroll rule" : "Create payroll rule"}</DialogTitle>
                        <DialogDescription>
                            Configure reusable additions and deductions used in payroll calculations.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRuleSubmit} className="space-y-4 py-2">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="ruleCode">Rule code</Label>
                                <Input
                                    id="ruleCode"
                                    placeholder="PAYE"
                                    required
                                    value={ruleForm.code}
                                    onChange={(event) =>
                                        setRuleForm((prev) => ({ ...prev, code: event.target.value }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="ruleName">Rule name</Label>
                                <Input
                                    id="ruleName"
                                    placeholder="PAYE Tax"
                                    required
                                    value={ruleForm.name}
                                    onChange={(event) =>
                                        setRuleForm((prev) => ({ ...prev, name: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label>Component type</Label>
                                <Select
                                    value={ruleForm.componentType}
                                    onValueChange={(value) =>
                                        setRuleForm((prev) => ({
                                            ...prev,
                                            componentType: value as PayrollComponentType,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select component type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {componentTypeOptions.map((value) => (
                                            <SelectItem key={value} value={value}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Value type</Label>
                                <Select
                                    value={ruleForm.valueType}
                                    onValueChange={(value) =>
                                        setRuleForm((prev) => ({
                                            ...prev,
                                            valueType: value as PayrollValueType,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select value type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {valueTypeOptions.map((value) => (
                                            <SelectItem key={value} value={value}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="ruleValue">Value</Label>
                                <Input
                                    id="ruleValue"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={ruleForm.value}
                                    onChange={(event) =>
                                        setRuleForm((prev) => ({
                                            ...prev,
                                            value: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select
                                value={ruleForm.isActive ? "active" : "inactive"}
                                onValueChange={(value) =>
                                    setRuleForm((prev) => ({ ...prev, isActive: value === "active" }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="ruleDescription">Description</Label>
                            <Textarea
                                id="ruleDescription"
                                className="min-h-24"
                                placeholder="What this payroll rule is used for..."
                                value={ruleForm.description}
                                onChange={(event) =>
                                    setRuleForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsRuleDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? "Saving..."
                                    : editingRule
                                        ? "Save changes"
                                        : "Create rule"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isAdjustmentDialogOpen}
                onOpenChange={setIsAdjustmentDialogOpen}
            >
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingAdjustment
                                ? "Edit employee adjustment"
                                : "Create employee adjustment"}
                        </DialogTitle>
                        <DialogDescription>
                            Configure employee-specific additions or deductions.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAdjustmentSubmit} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label>Employee</Label>
                            <Select
                                value={adjustmentForm.employeeId}
                                onValueChange={(value) =>
                                    setAdjustmentForm((prev) => ({
                                        ...prev,
                                        employeeId: value ?? "",
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select employee" />
                                </SelectTrigger>
                                <SelectContent>
                                    {employees.map((employee) => (
                                        <SelectItem key={employee.id} value={employee.id}>
                                            {employee.fullName} ({employee.employeeNumber})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="adjustmentName">Adjustment name</Label>
                                <Input
                                    id="adjustmentName"
                                    placeholder="Transport allowance"
                                    required
                                    value={adjustmentForm.name}
                                    onChange={(event) =>
                                        setAdjustmentForm((prev) => ({ ...prev, name: event.target.value }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select
                                    value={adjustmentForm.isActive ? "active" : "inactive"}
                                    onValueChange={(value) =>
                                        setAdjustmentForm((prev) => ({
                                            ...prev,
                                            isActive: value === "active",
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label>Component type</Label>
                                <Select
                                    value={adjustmentForm.componentType}
                                    onValueChange={(value) =>
                                        setAdjustmentForm((prev) => ({
                                            ...prev,
                                            componentType: value as PayrollComponentType,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select component" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {componentTypeOptions.map((value) => (
                                            <SelectItem key={value} value={value}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Value type</Label>
                                <Select
                                    value={adjustmentForm.valueType}
                                    onValueChange={(value) =>
                                        setAdjustmentForm((prev) => ({
                                            ...prev,
                                            valueType: value as PayrollValueType,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select value type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {valueTypeOptions.map((value) => (
                                            <SelectItem key={value} value={value}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="adjustmentValue">Value</Label>
                                <Input
                                    id="adjustmentValue"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={adjustmentForm.value}
                                    onChange={(event) =>
                                        setAdjustmentForm((prev) => ({
                                            ...prev,
                                            value: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="adjustmentDescription">Description</Label>
                            <Textarea
                                id="adjustmentDescription"
                                className="min-h-24"
                                placeholder="Optional note about this employee adjustment..."
                                value={adjustmentForm.description}
                                onChange={(event) =>
                                    setAdjustmentForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAdjustmentDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting
                                    ? "Saving..."
                                    : editingAdjustment
                                        ? "Save changes"
                                        : "Create adjustment"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmActionDialog
                open={Boolean(pendingRuleDelete)}
                onOpenChange={(open) => {
                    if (!open) setPendingRuleDelete(null);
                }}
                title="Delete payroll rule"
                description={`The payroll rule '${pendingRuleDelete?.code || ""}' will be soft-deleted and can be restored by an administrator.`}
                confirmLabel="Delete"
                destructive
                isSubmitting={isConfirming}
                onConfirm={confirmRuleDelete}
            />

            <ConfirmActionDialog
                open={Boolean(pendingAdjustmentDelete)}
                onOpenChange={(open) => {
                    if (!open) setPendingAdjustmentDelete(null);
                }}
                title="Delete employee adjustment"
                description={`The adjustment '${pendingAdjustmentDelete?.name || ""}' will be soft-deleted and can be restored by an administrator.`}
                confirmLabel="Delete"
                destructive
                isSubmitting={isConfirming}
                onConfirm={confirmAdjustmentDelete}
            />
        </DashboardLayout>
    );
}
