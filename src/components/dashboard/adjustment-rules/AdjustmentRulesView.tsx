"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import {
    createAdjustmentRule,
    deleteAdjustmentRule,
    updateAdjustmentRule,
} from "@/actions/material-adjustment-rule.actions";
import {
    AdjustmentRule,
    ComparisonOperator,
    CreateAdjustmentRule,
    MaterialItem,
    SuitType,
    UpdateAdjustmentRule,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Plus,
    Edit2,
    Trash2,
    ShieldAlert,
    RefreshCw,
    Download,
    SlidersHorizontal,
} from "lucide-react";

interface AdjustmentRulesViewProps {
    initialRules: AdjustmentRule[];
    totalPages: number;
    currentPage: number;
    materialItems: MaterialItem[];
    suitTypes: SuitType[];
    initialComponentId: string;
    initialMaterialId: string;
    initialSort: string;
    initialPageSize: number;
    errorMessage?: string;
}

const adjustmentSortOptions = [
    { value: "priority,asc", label: "Priority low to high" },
    { value: "priority,desc", label: "Priority high to low" },
    { value: "measurementKey,asc", label: "Measurement key A-Z" },
    { value: "measurementKey,desc", label: "Measurement key Z-A" },
    { value: "quantityAdjustment,desc", label: "Highest adjustment" },
];

const pageSizeOptions = [10, 20, 50, 100];

const operatorOptions: ComparisonOperator[] = [
    "GREATER_THAN",
    "GREATER_THAN_OR_EQUAL",
    "LESS_THAN",
    "LESS_THAN_OR_EQUAL",
    "EQUAL",
    "BETWEEN",
];

const emptyForm: CreateAdjustmentRule = {
    suitTypeComponentId: "",
    materialItemId: "",
    measurementKey: "",
    operator: "GREATER_THAN",
    thresholdValue: 0,
    thresholdUpperValue: undefined,
    quantityAdjustment: 0,
    priority: 1,
    description: "",
};

export default function AdjustmentRulesView({
    initialRules,
    totalPages,
    currentPage,
    materialItems,
    suitTypes,
    initialComponentId,
    initialMaterialId,
    initialSort,
    initialPageSize,
    errorMessage,
}: AdjustmentRulesViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [selectedComponentId, setSelectedComponentId] = useState(initialComponentId);
    const [selectedMaterialId, setSelectedMaterialId] = useState(initialMaterialId);
    const [sortBy, setSortBy] = useState(initialSort || "priority,asc");
    const [pageSize, setPageSize] = useState(initialPageSize || 20);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const [editingRule, setEditingRule] = useState<AdjustmentRule | null>(null);
    const [pendingDeleteRule, setPendingDeleteRule] = useState<AdjustmentRule | null>(null);

    const [form, setForm] = useState<CreateAdjustmentRule>(emptyForm);

    const componentOptions = useMemo(
        () =>
            suitTypes.flatMap((suitType) =>
                suitType.components.map((component) => ({
                    id: component.id,
                    label: `${suitType.name} - ${component.componentName}`,
                })),
            ),
        [suitTypes],
    );

    const componentLabelById = useMemo(
        () => new Map(componentOptions.map((option) => [option.id, option.label])),
        [componentOptions],
    );

    const materialNameById = useMemo(
        () => new Map(materialItems.map((material) => [material.id, material.name])),
        [materialItems],
    );

    const normalizedComponentId =
        selectedComponentId && componentLabelById.has(selectedComponentId)
            ? selectedComponentId
            : "";

    const normalizedMaterialId =
        selectedMaterialId && materialNameById.has(selectedMaterialId)
            ? selectedMaterialId
            : "";

    const sortedRules = useMemo(() => {
        const [field, direction] = sortBy.split(",") as [string, "asc" | "desc"];
        const modifier = direction === "asc" ? 1 : -1;

        const compareText = (a: string, b: string) =>
            a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });

        return [...initialRules].sort((a, b) => {
            if (field === "measurementKey") {
                return compareText(a.measurementKey, b.measurementKey) * modifier;
            }
            if (field === "quantityAdjustment") {
                return (a.quantityAdjustment - b.quantityAdjustment) * modifier;
            }
            return (a.priority - b.priority) * modifier;
        });
    }, [initialRules, sortBy]);

    const exportRulesCsv = () => {
        const headers = [
            "Measurement Key",
            "Operator",
            "Component",
            "Material",
            "Threshold",
            "Upper Threshold",
            "Quantity Adjustment",
            "Priority",
            "Description",
        ];

        const escape = (value: string | number | undefined | null) => {
            const stringValue = String(value ?? "");
            return `"${stringValue.replace(/\"/g, '""')}"`;
        };

        const rows = sortedRules.map((rule) => [
            rule.measurementKey,
            rule.operator,
            rule.componentName,
            rule.materialName,
            rule.thresholdValue,
            rule.thresholdUpperValue ?? "",
            rule.quantityAdjustment,
            rule.priority,
            rule.description || "",
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((cell) => escape(cell)).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `adjustment-rules-page-${currentPage + 1}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const updateParams = (mutator: (params: URLSearchParams) => void) => {
        const params = new URLSearchParams(searchParams.toString());
        mutator(params);
        router.push(`/dashboard/adjustment-rules?${params.toString()}`);
    };

    const goToPage = (nextPage: number) => {
        updateParams((params) => {
            params.set("page", String(nextPage));
        });
    };

    const applyFilters = () => {
        updateParams((params) => {
            if (normalizedComponentId) {
                params.set("componentId", normalizedComponentId);
            } else {
                params.delete("componentId");
            }

            if (normalizedMaterialId) {
                params.set("materialId", normalizedMaterialId);
            } else {
                params.delete("materialId");
            }

            params.set("sort", sortBy);
            params.set("size", String(pageSize));

            params.set("page", "0");
        });
    };

    const clearFilters = () => {
        setSelectedComponentId("");
        setSelectedMaterialId("");
        updateParams((params) => {
            params.delete("componentId");
            params.delete("materialId");
            params.set("sort", sortBy);
            params.set("size", String(pageSize));
            params.set("page", "0");
        });
    };

    const openCreateDialog = () => {
        setEditingRule(null);
        setForm(emptyForm);
        setIsFormOpen(true);
    };

    const openEditDialog = (rule: AdjustmentRule) => {
        setEditingRule(rule);
        setForm({
            suitTypeComponentId: rule.suitTypeComponentId,
            materialItemId: rule.materialItemId,
            measurementKey: rule.measurementKey,
            operator: rule.operator,
            thresholdValue: rule.thresholdValue,
            thresholdUpperValue: rule.thresholdUpperValue,
            quantityAdjustment: rule.quantityAdjustment,
            priority: rule.priority,
            description: rule.description,
        });
        setIsFormOpen(true);
    };

    const submitForm = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const payload: CreateAdjustmentRule = {
            ...form,
            thresholdValue: Number(form.thresholdValue || 0),
            thresholdUpperValue:
                form.thresholdUpperValue === undefined || form.thresholdUpperValue === null
                    ? undefined
                    : Number(form.thresholdUpperValue),
            quantityAdjustment: Number(form.quantityAdjustment || 0),
            priority: Number(form.priority || 1),
        };

        const result = editingRule
            ? await updateAdjustmentRule(editingRule.id, payload as UpdateAdjustmentRule)
            : await createAdjustmentRule(payload);

        if (result.success) {
            toast.success(editingRule ? "Adjustment rule updated." : "Adjustment rule created.");
            setIsFormOpen(false);
            router.refresh();
        } else {
            toast.error(result.error || "Could not save this adjustment rule.");
        }

        setIsSubmitting(false);
    };

    const confirmDelete = async () => {
        if (!pendingDeleteRule) return;

        setIsConfirming(true);
        const result = await deleteAdjustmentRule(pendingDeleteRule.id);

        if (result.success) {
            toast.success("Adjustment rule deleted.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not delete this rule.");
        }

        setIsConfirming(false);
        setPendingDeleteRule(null);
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

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="page-title text-2xl tracking-tight">Material adjustment rules</h1>
                        <p className="text-muted-foreground">
                            Define measurement-aware quantity adjustments for suit component materials.
                        </p>
                    </div>
                    <Button onClick={openCreateDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add rule
                    </Button>
                </div>

                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight">Rule Filters and Data Controls</h2>
                            <p className="text-sm text-muted-foreground">
                                Refine by component and material, then export or sort for analysis.
                            </p>
                        </div>
                        <Button variant="outline" onClick={exportRulesCsv}>
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </Button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-5">
                        <div className="space-y-2">
                            <Label>Component</Label>
                            <Select
                                value={
                                    normalizedComponentId
                                        ? normalizedComponentId
                                        : "ALL"
                                }
                                onValueChange={(value) =>
                                    setSelectedComponentId(!value || value === "ALL" ? "" : value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Any component">
                                        {normalizedComponentId ? componentLabelById.get(normalizedComponentId) : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">Any component</SelectItem>
                                    {componentOptions.map((option) => (
                                        <SelectItem key={option.id} value={option.id}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Material item</Label>
                            <Select
                                value={
                                    normalizedMaterialId
                                        ? normalizedMaterialId
                                        : "ALL"
                                }
                                onValueChange={(value) =>
                                    setSelectedMaterialId(!value || value === "ALL" ? "" : value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Any material">
                                        {normalizedMaterialId ? materialNameById.get(normalizedMaterialId) : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">Any material</SelectItem>
                                    {materialItems.map((material) => (
                                        <SelectItem key={material.id} value={material.id}>
                                            {material.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Sort by</Label>
                            <Select
                                value={sortBy}
                                onValueChange={(value) => setSortBy(value || "priority,asc")}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {adjustmentSortOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Rows per page</Label>
                            <Select
                                value={String(pageSize)}
                                onValueChange={(value) => setPageSize(Number(value || 20))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {pageSizeOptions.map((sizeOption) => (
                                        <SelectItem key={sizeOption} value={String(sizeOption)}>
                                            {sizeOption}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-end gap-2">
                            <Button className="flex-1" onClick={applyFilters}>
                                <SlidersHorizontal className="mr-2 h-4 w-4" />
                                Apply filters
                            </Button>
                            <Button type="button" variant="outline" onClick={clearFilters}>
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/10 text-muted-foreground">
                                    <th className="h-12 px-4 text-left font-medium">Rule</th>
                                    <th className="h-12 px-4 text-left font-medium">Component</th>
                                    <th className="h-12 px-4 text-left font-medium">Material</th>
                                    <th className="h-12 px-4 text-left font-medium">Threshold</th>
                                    <th className="h-12 px-4 text-left font-medium">Adjustment</th>
                                    <th className="h-12 px-4 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedRules.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No adjustment rules found.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedRules.map((rule) => (
                                        <tr key={rule.id} className="border-b transition-colors hover:bg-muted/50">
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{rule.measurementKey}</span>
                                                    <span className="text-xs text-muted-foreground">{rule.operator}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle">{rule.componentName}</td>
                                            <td className="p-4 align-middle">{rule.materialName}</td>
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span>{String(rule.thresholdValue)}</span>
                                                    {rule.thresholdUpperValue !== undefined && rule.thresholdUpperValue !== null && (
                                                        <span className="text-xs text-muted-foreground">to {String(rule.thresholdUpperValue)}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="secondary">{String(rule.quantityAdjustment)}</Badge>
                                                    <span className="text-xs text-muted-foreground">P{rule.priority}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(rule)}>
                                                        <Edit2 className="h-4 w-4 text-muted-foreground" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => setPendingDeleteRule(rule)}>
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/10 p-4 text-sm text-muted-foreground">
                        <span>
                            Page {currentPage + 1} of {totalPages || 1}
                        </span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 0}
                                onClick={() => goToPage(0)}
                            >
                                First
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 0}
                                onClick={() => goToPage(Math.max(currentPage - 1, 0))}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => goToPage(Math.min(currentPage + 1, Math.max(totalPages - 1, 0)))}
                            >
                                Next
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() => goToPage(Math.max(totalPages - 1, 0))}
                            >
                                Last
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{editingRule ? "Edit adjustment rule" : "Create adjustment rule"}</DialogTitle>
                        <DialogDescription>
                            Configure threshold logic that adjusts required quantities for materials.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4 py-2">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Suit component</Label>
                                <Select
                                    value={form.suitTypeComponentId || ""}
                                    onValueChange={(value) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            suitTypeComponentId: value || "",
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a component">
                                            {form.suitTypeComponentId ? componentLabelById.get(form.suitTypeComponentId) : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {componentOptions.map((option) => (
                                            <SelectItem key={option.id} value={option.id}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Material item</Label>
                                <Select
                                    value={form.materialItemId || ""}
                                    onValueChange={(value) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            materialItemId: value || "",
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select material item">
                                            {form.materialItemId ? materialNameById.get(form.materialItemId) : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {materialItems.map((material) => (
                                            <SelectItem key={material.id} value={material.id}>
                                                {material.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="measurement-key">Measurement key</Label>
                                <Input
                                    id="measurement-key"
                                    required
                                    value={form.measurementKey}
                                    onChange={(event) =>
                                        setForm((prev) => ({ ...prev, measurementKey: event.target.value }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Operator</Label>
                                <Select
                                    value={form.operator}
                                    onValueChange={(value) => {
                                        if (!value) return;
                                        setForm((prev) => ({
                                            ...prev,
                                            operator: value as ComparisonOperator,
                                        }));
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {operatorOptions.map((operator) => (
                                            <SelectItem key={operator} value={operator}>
                                                {operator}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="priority">Priority</Label>
                                <Input
                                    id="priority"
                                    type="number"
                                    min="1"
                                    value={String(form.priority ?? 1)}
                                    onChange={(event) =>
                                        setForm((prev) => ({ ...prev, priority: Number(event.target.value || 1) }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="threshold">Threshold value</Label>
                                <Input
                                    id="threshold"
                                    type="number"
                                    required
                                    step="0.01"
                                    value={String(form.thresholdValue)}
                                    onChange={(event) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            thresholdValue: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="threshold-upper">Upper threshold (optional)</Label>
                                <Input
                                    id="threshold-upper"
                                    type="number"
                                    step="0.01"
                                    value={form.thresholdUpperValue ?? ""}
                                    onChange={(event) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            thresholdUpperValue:
                                                event.target.value.trim() === ""
                                                    ? undefined
                                                    : Number(event.target.value),
                                        }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity-adjustment">Quantity adjustment</Label>
                                <Input
                                    id="quantity-adjustment"
                                    type="number"
                                    required
                                    step="0.01"
                                    value={String(form.quantityAdjustment)}
                                    onChange={(event) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            quantityAdjustment: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rule-description">Description</Label>
                            <Textarea
                                id="rule-description"
                                value={form.description || ""}
                                onChange={(event) =>
                                    setForm((prev) => ({ ...prev, description: event.target.value }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : editingRule ? "Save changes" : "Create rule"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmActionDialog
                open={Boolean(pendingDeleteRule)}
                onOpenChange={(open) => {
                    if (!open) setPendingDeleteRule(null);
                }}
                title="Delete adjustment rule"
                description="This rule will no longer be applied during estimate generation and material adjustment."
                confirmLabel="Delete"
                destructive
                isSubmitting={isConfirming}
                onConfirm={confirmDelete}
            />
        </DashboardLayout>
    );
}
