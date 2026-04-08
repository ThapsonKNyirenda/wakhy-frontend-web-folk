"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import {
    addMaterialTemplate,
    addSuitTypeComponent,
    createSuitType,
    deleteSuitType,
    removeMaterialTemplate,
    removeSuitTypeComponent,
    updateSuitType,
} from "@/actions/suit-type.actions";
import {
    CreateComponentMaterialTemplate,
    CreateSuitType,
    CreateSuitTypeComponent,
    MaterialItem,
    SuitType,
    UpdateSuitType,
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
    Download,
    Trash2,
    Layers,
    SlidersHorizontal,
    ShieldAlert,
    PlusCircle,
    Unplug,
} from "lucide-react";

interface SuitTypesViewProps {
    initialSuitTypes: SuitType[];
    totalPages: number;
    currentPage: number;
    materialItems: MaterialItem[];
    initialSort: string;
    initialPageSize: number;
    errorMessage?: string;
}

const suitTypeSortOptions = [
    { value: "name,asc", label: "Name A-Z" },
    { value: "name,desc", label: "Name Z-A" },
    { value: "dateCreated,desc", label: "Newest first" },
    { value: "dateCreated,asc", label: "Oldest first" },
    { value: "components,desc", label: "Most components" },
];

const pageSizeOptions = [10, 20, 50, 100];

const emptySuitTypeForm: CreateSuitType = {
    name: "",
    description: "",
};

const emptyComponentForm: CreateSuitTypeComponent = {
    suitTypeId: "",
    componentName: "",
    description: "",
    sortOrder: 1,
};

const emptyTemplateForm: CreateComponentMaterialTemplate = {
    suitTypeComponentId: "",
    materialItemId: "",
    defaultQuantity: 0,
    notes: "",
};

export default function SuitTypesView({
    initialSuitTypes,
    totalPages,
    currentPage,
    materialItems,
    initialSort,
    initialPageSize,
    errorMessage,
}: SuitTypesViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [selectedSuitTypeId, setSelectedSuitTypeId] = useState(
        initialSuitTypes[0]?.id || "",
    );
    const [sortBy, setSortBy] = useState(initialSort || "name,asc");
    const [pageSize, setPageSize] = useState(initialPageSize || 20);

    const [isSuitTypeDialogOpen, setIsSuitTypeDialogOpen] = useState(false);
    const [isComponentDialogOpen, setIsComponentDialogOpen] = useState(false);
    const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const [editingSuitType, setEditingSuitType] = useState<SuitType | null>(null);
    const [pendingDeleteSuitType, setPendingDeleteSuitType] = useState<SuitType | null>(
        null,
    );

    const [suitTypeForm, setSuitTypeForm] = useState<CreateSuitType>(emptySuitTypeForm);
    const [componentForm, setComponentForm] = useState<CreateSuitTypeComponent>(emptyComponentForm);
    const [templateForm, setTemplateForm] =
        useState<CreateComponentMaterialTemplate>(emptyTemplateForm);

    const suitTypeNameById = useMemo(
        () => new Map(initialSuitTypes.map((suitType) => [suitType.id, suitType.name])),
        [initialSuitTypes],
    );

    const materialNameById = useMemo(
        () => new Map(materialItems.map((material) => [material.id, material.name])),
        [materialItems],
    );

    const normalizedSelectedSuitTypeId =
        selectedSuitTypeId && suitTypeNameById.has(selectedSuitTypeId)
            ? selectedSuitTypeId
            : initialSuitTypes[0]?.id || "";

    const activeSuitType = useMemo(
        () =>
            initialSuitTypes.find((suitType) => suitType.id === normalizedSelectedSuitTypeId) ||
            initialSuitTypes[0] ||
            null,
        [normalizedSelectedSuitTypeId, initialSuitTypes],
    );

    const sortedSuitTypes = useMemo(() => {
        const [field, direction] = sortBy.split(",") as [string, "asc" | "desc"];
        const modifier = direction === "asc" ? 1 : -1;

        const compareText = (a: string, b: string) =>
            a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });

        return [...initialSuitTypes].sort((a, b) => {
            if (field === "dateCreated") return compareText(a.dateCreated || "", b.dateCreated || "") * modifier;
            if (field === "components") return (a.components.length - b.components.length) * modifier;
            return compareText(a.name, b.name) * modifier;
        });
    }, [initialSuitTypes, sortBy]);

    const exportSuitTypesCsv = () => {
        const headers = ["Name", "Description", "Components", "Status", "Created"];

        const escape = (value: string | number | undefined | null) => {
            const stringValue = String(value ?? "");
            return `"${stringValue.replace(/\"/g, '""')}"`;
        };

        const rows = sortedSuitTypes.map((suitType) => [
            suitType.name,
            suitType.description || "",
            suitType.components.length,
            suitType.isActive ? "Active" : "Inactive",
            suitType.dateCreated || "",
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((cell) => escape(cell)).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `suit-types-page-${currentPage + 1}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const updateParams = (mutator: (params: URLSearchParams) => void) => {
        const params = new URLSearchParams(searchParams.toString());
        mutator(params);
        router.push(`/dashboard/suit-types?${params.toString()}`);
    };

    const goToPage = (nextPage: number) => {
        updateParams((params) => {
            params.set("page", String(nextPage));
        });
    };

    const openCreateSuitType = () => {
        setEditingSuitType(null);
        setSuitTypeForm(emptySuitTypeForm);
        setIsSuitTypeDialogOpen(true);
    };

    const openEditSuitType = (suitType: SuitType) => {
        setEditingSuitType(suitType);
        setSuitTypeForm({
            name: suitType.name,
            description: suitType.description || "",
        });
        setIsSuitTypeDialogOpen(true);
    };

    const submitSuitType = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = editingSuitType
            ? await updateSuitType(editingSuitType.id, suitTypeForm as UpdateSuitType)
            : await createSuitType(suitTypeForm);

        if (result.success) {
            toast.success(editingSuitType ? "Suit type updated." : "Suit type created.");
            setIsSuitTypeDialogOpen(false);
            router.refresh();
        } else {
            toast.error(result.error || "Could not save this suit type.");
        }

        setIsSubmitting(false);
    };

    const submitComponent = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await addSuitTypeComponent({
            ...componentForm,
            sortOrder: Number(componentForm.sortOrder || 1),
        });

        if (result.success) {
            toast.success("Component added.");
            setIsComponentDialogOpen(false);
            setComponentForm(emptyComponentForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not add component.");
        }

        setIsSubmitting(false);
    };

    const submitTemplate = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const result = await addMaterialTemplate({
            ...templateForm,
            defaultQuantity: Number(templateForm.defaultQuantity || 0),
        });

        if (result.success) {
            toast.success("Material template added.");
            setIsTemplateDialogOpen(false);
            setTemplateForm(emptyTemplateForm);
            router.refresh();
        } else {
            toast.error(result.error || "Could not add material template.");
        }

        setIsSubmitting(false);
    };

    const confirmDeleteSuitType = async () => {
        if (!pendingDeleteSuitType) return;

        setIsConfirming(true);
        const result = await deleteSuitType(pendingDeleteSuitType.id);

        if (result.success) {
            toast.success("Suit type deleted.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not delete this suit type.");
        }

        setIsConfirming(false);
        setPendingDeleteSuitType(null);
    };

    const handleRemoveComponent = async (suitTypeId: string, componentId: string) => {
        const result = await removeSuitTypeComponent(suitTypeId, componentId);
        if (result.success) {
            toast.success("Component removed.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not remove this component.");
        }
    };

    const handleRemoveTemplate = async (suitTypeId: string, templateId: string) => {
        const result = await removeMaterialTemplate(suitTypeId, templateId);
        if (result.success) {
            toast.success("Material template removed.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not remove this template.");
        }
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
                        <h1 className="page-title text-2xl tracking-tight">Suit types and templates</h1>
                        <p className="text-muted-foreground">
                            Manage suit blueprints, components, and default materials for each style.
                        </p>
                    </div>
                    <Button onClick={openCreateSuitType}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add suit type
                    </Button>
                </div>

                <div className="rounded-xl border bg-card shadow-sm">
                    <div className="border-b bg-muted/20 p-4">
                        <div className="grid gap-3 md:grid-cols-4">
                            <div className="space-y-2">
                                <Label>Sort by</Label>
                                <Select value={sortBy} onValueChange={(value) => setSortBy(value || "name,asc")}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suitTypeSortOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Rows per page</Label>
                                <Select value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value || 20))}>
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
                            <div className="flex items-end gap-2 md:col-span-2 md:justify-end">
                                <Button
                                    variant="outline"
                                    onClick={exportSuitTypesCsv}
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    Export CSV
                                </Button>
                                <Button
                                    onClick={() => {
                                        updateParams((params) => {
                                            params.set("sort", sortBy);
                                            params.set("size", String(pageSize));
                                            params.set("page", "0");
                                        });
                                    }}
                                >
                                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                                    Apply
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/10 text-muted-foreground">
                                    <th className="h-12 px-4 text-left font-medium">Suit type</th>
                                    <th className="h-12 px-4 text-left font-medium">Components</th>
                                    <th className="h-12 px-4 text-left font-medium">Status</th>
                                    <th className="h-12 px-4 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedSuitTypes.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="h-24 text-center text-muted-foreground">
                                            No suit types found.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedSuitTypes.map((suitType) => (
                                        <tr key={suitType.id} className="border-b transition-colors hover:bg-muted/50">
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{suitType.name}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {suitType.description || "No description"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle">{suitType.components.length}</td>
                                            <td className="p-4 align-middle">
                                                {suitType.isActive ? (
                                                    <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">Inactive</Badge>
                                                )}
                                            </td>
                                            <td className="p-4 align-middle text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Open blueprint"
                                                        onClick={() => setSelectedSuitTypeId(suitType.id)}
                                                    >
                                                        <Layers className="h-4 w-4 text-indigo-500" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => openEditSuitType(suitType)}>
                                                        <Edit2 className="h-4 w-4 text-muted-foreground" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setPendingDeleteSuitType(suitType)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        title="Add component"
                                                        onClick={() => {
                                                            setComponentForm({
                                                                ...emptyComponentForm,
                                                                suitTypeId: suitType.id,
                                                            });
                                                            setIsComponentDialogOpen(true);
                                                        }}
                                                    >
                                                        <PlusCircle className="h-4 w-4 text-emerald-500" />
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
                            <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => goToPage(0)}>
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

                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <h2 className="text-base font-semibold">Blueprint Selection Workspace</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Select the blueprint below to manage its components and materials.
                    </p>
                    <div className="mt-4">
                        <Select
                            value={normalizedSelectedSuitTypeId || ""}
                            onValueChange={(value) => setSelectedSuitTypeId(value || "")}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a suit type">
                                    {normalizedSelectedSuitTypeId
                                        ? suitTypeNameById.get(normalizedSelectedSuitTypeId)
                                        : undefined}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {sortedSuitTypes.map((suitType) => (
                                    <SelectItem key={suitType.id} value={suitType.id}>
                                        {suitType.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {activeSuitType && (
                    <div className="rounded-xl border bg-card p-4 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Component blueprint for {activeSuitType.name}</h2>
                                <p className="text-sm text-muted-foreground">
                                    Manage nested components and material templates for this suit type.
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setComponentForm({
                                        ...emptyComponentForm,
                                        suitTypeId: activeSuitType.id,
                                    });
                                    setIsComponentDialogOpen(true);
                                }}
                            >
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add component
                            </Button>
                        </div>

                        <div className="space-y-4">
                            {activeSuitType.components.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                                    No components yet for this suit type.
                                </div>
                            ) : (
                                activeSuitType.components.map((component) => (
                                    <div key={component.id} className="rounded-lg border p-4">
                                        <div className="mb-3 flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{component.componentName}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {component.description || "No description"}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setTemplateForm({
                                                            ...emptyTemplateForm,
                                                            suitTypeComponentId: component.id,
                                                        });
                                                        setIsTemplateDialogOpen(true);
                                                    }}
                                                >
                                                    <PlusCircle className="mr-2 h-4 w-4" />
                                                    Add material template
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => handleRemoveComponent(activeSuitType.id, component.id)}
                                                    title="Remove component"
                                                >
                                                    <Unplug className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            {component.materialTemplates.length === 0 ? (
                                                <p className="text-xs text-muted-foreground">No templates for this component.</p>
                                            ) : (
                                                component.materialTemplates.map((template) => (
                                                    <div
                                                        key={template.id}
                                                        className="flex items-center justify-between rounded-md border bg-muted/20 px-3 py-2"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-medium">{template.materialName}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Qty {String(template.defaultQuantity)} {template.unitOfMeasure}
                                                            </p>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                handleRemoveTemplate(activeSuitType.id, template.id)
                                                            }
                                                            title="Remove template"
                                                        >
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                        </Button>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

            </div>

            <Dialog open={isSuitTypeDialogOpen} onOpenChange={setIsSuitTypeDialogOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingSuitType ? "Edit suit type" : "Create suit type"}</DialogTitle>
                        <DialogDescription>
                            Define a suit blueprint that can be reused for order flows and estimates.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitSuitType} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label htmlFor="suit-type-name">Name</Label>
                            <Input
                                id="suit-type-name"
                                required
                                value={suitTypeForm.name}
                                onChange={(event) =>
                                    setSuitTypeForm((prev) => ({ ...prev, name: event.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="suit-type-description">Description</Label>
                            <Textarea
                                id="suit-type-description"
                                value={suitTypeForm.description || ""}
                                onChange={(event) =>
                                    setSuitTypeForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsSuitTypeDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : editingSuitType ? "Save changes" : "Create suit type"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isComponentDialogOpen} onOpenChange={setIsComponentDialogOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Add suit component</DialogTitle>
                        <DialogDescription>
                            Add a measurable component under a suit type blueprint.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitComponent} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label>Suit type</Label>
                            <Select
                                value={componentForm.suitTypeId}
                                onValueChange={(value) =>
                                    setComponentForm((prev) => ({
                                        ...prev,
                                        suitTypeId: value || "",
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select suit type">
                                        {componentForm.suitTypeId ? suitTypeNameById.get(componentForm.suitTypeId) : undefined}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {initialSuitTypes.map((suitType) => (
                                        <SelectItem key={suitType.id} value={suitType.id}>
                                            {suitType.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="component-name">Component name</Label>
                            <Input
                                id="component-name"
                                required
                                value={componentForm.componentName}
                                onChange={(event) =>
                                    setComponentForm((prev) => ({
                                        ...prev,
                                        componentName: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="component-sort-order">Sort order</Label>
                                <Input
                                    id="component-sort-order"
                                    type="number"
                                    min="1"
                                    value={String(componentForm.sortOrder || 1)}
                                    onChange={(event) =>
                                        setComponentForm((prev) => ({
                                            ...prev,
                                            sortOrder: Number(event.target.value || 1),
                                        }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="component-description">Description</Label>
                                <Input
                                    id="component-description"
                                    value={componentForm.description || ""}
                                    onChange={(event) =>
                                        setComponentForm((prev) => ({
                                            ...prev,
                                            description: event.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsComponentDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Adding..." : "Add component"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Add material template</DialogTitle>
                        <DialogDescription>
                            Link catalog materials to suit components with default quantities.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitTemplate} className="space-y-4 py-2">
                        <div className="space-y-2">
                            <Label>Material item</Label>
                            <Select
                                value={templateForm.materialItemId}
                                onValueChange={(value) =>
                                    setTemplateForm((prev) => ({
                                        ...prev,
                                        materialItemId: value || "",
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select material item">
                                        {templateForm.materialItemId ? materialNameById.get(templateForm.materialItemId) : undefined}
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="default-quantity">Default quantity</Label>
                                <Input
                                    id="default-quantity"
                                    type="number"
                                    required
                                    step="0.01"
                                    min="0"
                                    value={String(templateForm.defaultQuantity)}
                                    onChange={(event) =>
                                        setTemplateForm((prev) => ({
                                            ...prev,
                                            defaultQuantity: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="template-notes">Notes</Label>
                                <Input
                                    id="template-notes"
                                    value={templateForm.notes || ""}
                                    onChange={(event) =>
                                        setTemplateForm((prev) => ({ ...prev, notes: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Adding..." : "Add template"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmActionDialog
                open={Boolean(pendingDeleteSuitType)}
                onOpenChange={(open) => {
                    if (!open) setPendingDeleteSuitType(null);
                }}
                title="Delete suit type"
                description="This suit type and related blueprint links will be removed from active use."
                confirmLabel="Delete"
                destructive
                isSubmitting={isConfirming}
                onConfirm={confirmDeleteSuitType}
            />
        </DashboardLayout>
    );
}
