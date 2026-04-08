"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import {
    createMaterialItem,
    deleteMaterialItem,
    restoreMaterialItem,
    updateMaterialItem,
} from "@/actions/material-item.actions";
import {
    CreateMaterialItem,
    MaterialCategory,
    MaterialItem,
    UnitOfMeasure,
    UpdateMaterialItem,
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
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
    Search,
    Plus,
    Download,
    Edit2,
    SlidersHorizontal,
    Trash2,
    Undo2,
    ShieldAlert,
} from "lucide-react";

interface MaterialItemsViewProps {
    initialItems: MaterialItem[];
    totalPages: number;
    currentPage: number;
    selectedCategory: MaterialCategory | "ALL";
    initialQuery: string;
    initialSort: string;
    initialPageSize: number;
    errorMessage?: string;
}

const materialSortOptions = [
    { value: "name,asc", label: "Name A-Z" },
    { value: "name,desc", label: "Name Z-A" },
    { value: "unitPrice,asc", label: "Price low to high" },
    { value: "unitPrice,desc", label: "Price high to low" },
    { value: "dateCreated,desc", label: "Newest first" },
];

const pageSizeOptions = [10, 20, 50, 100];

const materialCategories: Array<MaterialCategory | "ALL"> = [
    "ALL",
    "FABRIC",
    "BUTTON",
    "ZIP",
    "LINING",
    "THREAD",
    "PADDING",
    "ACCESSORY",
    "OTHER",
];

const unitOfMeasureOptions: UnitOfMeasure[] = [
    "METER",
    "PIECE",
    "PAIR",
    "ROLL",
    "YARD",
    "SET",
];

const emptyCreateForm: CreateMaterialItem = {
    name: "",
    category: "FABRIC",
    unitOfMeasure: "METER",
    unitPrice: 0,
    description: "",
};

const formatCurrency = (value: number) =>
    Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export default function MaterialItemsView({
    initialItems,
    totalPages,
    currentPage,
    selectedCategory,
    initialQuery,
    initialSort,
    initialPageSize,
    errorMessage,
}: MaterialItemsViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [query, setQuery] = useState(initialQuery);
    const [category, setCategory] = useState<MaterialCategory | "ALL">(selectedCategory);
    const [sortBy, setSortBy] = useState(initialSort || "name,asc");
    const [pageSize, setPageSize] = useState(initialPageSize || 20);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);

    const [editingItem, setEditingItem] = useState<MaterialItem | null>(null);
    const [pendingItem, setPendingItem] = useState<MaterialItem | null>(null);

    const [createForm, setCreateForm] = useState<CreateMaterialItem>(emptyCreateForm);

    const sortedItems = useMemo(() => {
        const [field, direction] = sortBy.split(",") as [string, "asc" | "desc"];
        const modifier = direction === "asc" ? 1 : -1;

        const compareText = (a: string, b: string) =>
            a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });

        return [...initialItems].sort((a, b) => {
            if (field === "unitPrice") return (a.unitPrice - b.unitPrice) * modifier;
            if (field === "dateCreated") return compareText(a.dateCreated || "", b.dateCreated || "") * modifier;
            return compareText(a.name, b.name) * modifier;
        });
    }, [initialItems, sortBy]);

    const exportItemsCsv = () => {
        const headers = ["Name", "Category", "Unit", "Unit Price", "Status", "Description"];
        const escape = (value: string | number | undefined | null) => {
            const stringValue = String(value ?? "");
            return `"${stringValue.replace(/\"/g, '""')}"`;
        };

        const rows = sortedItems.map((item) => [
            item.name,
            item.category,
            item.unitOfMeasure,
            item.unitPrice,
            item.isActive ? "Active" : "Deleted",
            item.description || "",
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((cell) => escape(cell)).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `material-items-page-${currentPage + 1}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            const next = query.trim();
            const params = new URLSearchParams(searchParams.toString());
            const currentQuery = searchParams.get("query") || "";

            if (next === currentQuery) return;

            if (next) params.set("query", next);
            else params.delete("query");

            params.set("page", "0");
            router.push(`/dashboard/material-items?${params.toString()}`);
        }, 300);

        return () => clearTimeout(timeout);
    }, [query, router, searchParams]);

    const updateParams = (mutator: (params: URLSearchParams) => void) => {
        const params = new URLSearchParams(searchParams.toString());
        mutator(params);
        router.push(`/dashboard/material-items?${params.toString()}`);
    };

    const goToPage = (nextPage: number) => {
        updateParams((params) => {
            params.set("page", String(nextPage));
        });
    };

    const openCreateDialog = () => {
        setEditingItem(null);
        setCreateForm(emptyCreateForm);
        setIsFormOpen(true);
    };

    const openEditDialog = (item: MaterialItem) => {
        setEditingItem(item);
        setCreateForm({
            name: item.name,
            category: item.category,
            unitOfMeasure: item.unitOfMeasure,
            unitPrice: item.unitPrice,
            description: item.description || "",
        });
        setIsFormOpen(true);
    };

    const submitForm = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsSubmitting(true);

        const payload: CreateMaterialItem = {
            ...createForm,
            unitPrice: Number(createForm.unitPrice || 0),
        };

        const result = editingItem
            ? await updateMaterialItem(editingItem.id, payload as UpdateMaterialItem)
            : await createMaterialItem(payload);

        if (result.success) {
            toast.success(editingItem ? "Material item updated." : "Material item created.");
            setIsFormOpen(false);
            router.refresh();
        } else {
            toast.error(result.error || "Could not save this material item.");
        }

        setIsSubmitting(false);
    };

    const confirmToggleDelete = async () => {
        if (!pendingItem) return;

        setIsConfirming(true);
        const result = pendingItem.isActive
            ? await deleteMaterialItem(pendingItem.id)
            : await restoreMaterialItem(pendingItem.id);

        if (result.success) {
            toast.success(pendingItem.isActive ? "Material item deleted." : "Material item restored.");
            router.refresh();
        } else {
            toast.error(result.error || "Could not update this material item.");
        }

        setIsConfirming(false);
        setPendingItem(null);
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
                        <h1 className="page-title text-2xl tracking-tight">Material catalog</h1>
                        <p className="text-muted-foreground">
                            Maintain your fabrics, trims, and pricing inputs used in suit estimation.
                        </p>
                    </div>
                    <Button onClick={openCreateDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add material item
                    </Button>
                </div>

                <div className="rounded-xl border bg-card shadow-sm">
                    <div className="border-b bg-muted/20 p-4">
                        <div className="grid gap-3 md:grid-cols-5">
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    className="pl-9"
                                    placeholder="Search material by name..."
                                />
                            </div>

                            <Select
                                value={category}
                                onValueChange={(value) => {
                                    const nextCategory = value as MaterialCategory | "ALL";
                                    setCategory(nextCategory);
                                    updateParams((params) => {
                                        if (nextCategory === "ALL") {
                                            params.delete("category");
                                        } else {
                                            params.set("category", nextCategory);
                                        }
                                        params.set("page", "0");
                                    });
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Filter by category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {materialCategories.map((itemCategory) => (
                                        <SelectItem key={itemCategory} value={itemCategory}>

                                            <div className="space-y-2">
                                                <Label>Sort by</Label>
                                                <Select value={sortBy} onValueChange={(value) => setSortBy(value || "name,asc")}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {materialSortOptions.map((option) => (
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
                                                <Button variant="outline" onClick={exportItemsCsv}>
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
                                            {itemCategory === "ALL" ? "All categories" : itemCategory}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/10 text-muted-foreground">
                                    <th className="h-12 px-4 text-left font-medium">Item</th>
                                    <th className="h-12 px-4 text-left font-medium">Category</th>
                                    <th className="h-12 px-4 text-left font-medium">Unit</th>
                                    <th className="h-12 px-4 text-left font-medium">Unit Price</th>
                                    <th className="h-12 px-4 text-left font-medium">Status</th>
                                    <th className="h-12 px-4 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No material items found.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedItems.map((item) => (
                                        <tr key={item.id} className="border-b transition-colors hover:bg-muted/50">
                                            <td className="p-4 align-middle">
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{item.name}</span>
                                                    <span className="text-xs text-muted-foreground">{item.description || "No description"}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 align-middle">
                                                <Badge variant="secondary">{item.category}</Badge>
                                            </td>
                                            <td className="p-4 align-middle">{item.unitOfMeasure}</td>
                                            <td className="p-4 align-middle">{formatCurrency(item.unitPrice)}</td>
                                            <td className="p-4 align-middle">
                                                {item.isActive ? (
                                                    <Badge variant="outline" className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                                        Deleted
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="p-4 align-middle text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(item)}>
                                                        <Edit2 className="h-4 w-4 text-muted-foreground" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setPendingItem(item)}
                                                        title={item.isActive ? "Delete" : "Restore"}
                                                    >
                                                        {item.isActive ? (
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                        ) : (
                                                            <Undo2 className="h-4 w-4 text-emerald-500" />
                                                        )}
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
            </div>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Edit material item" : "Create material item"}</DialogTitle>
                        <DialogDescription>
                            Keep your material catalog clean and accurate for pricing and estimate generation.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitForm} className="space-y-4 py-2">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="material-name">Name</Label>
                                <Input
                                    id="material-name"
                                    required
                                    value={createForm.name}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({ ...prev, name: event.target.value }))
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="material-unit-price">Unit price</Label>
                                <Input
                                    id="material-unit-price"
                                    required
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={String(createForm.unitPrice)}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            unitPrice: Number(event.target.value || 0),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Select
                                    value={createForm.category}
                                    onValueChange={(value) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            category: value as MaterialCategory,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {materialCategories
                                            .filter((itemCategory) => itemCategory !== "ALL")
                                            .map((itemCategory) => (
                                                <SelectItem key={itemCategory} value={itemCategory}>
                                                    {itemCategory}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Unit of measure</Label>
                                <Select
                                    value={createForm.unitOfMeasure}
                                    onValueChange={(value) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            unitOfMeasure: value as UnitOfMeasure,
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {unitOfMeasureOptions.map((unit) => (
                                            <SelectItem key={unit} value={unit}>
                                                {unit}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="material-description">Description</Label>
                            <Textarea
                                id="material-description"
                                value={createForm.description || ""}
                                onChange={(event) =>
                                    setCreateForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : editingItem ? "Save changes" : "Create item"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmActionDialog
                open={Boolean(pendingItem)}
                onOpenChange={(open) => {
                    if (!open) setPendingItem(null);
                }}
                title={pendingItem?.isActive ? "Delete material item" : "Restore material item"}
                description={
                    pendingItem?.isActive
                        ? "This material item will be archived and hidden from active usage."
                        : "This material item will be restored and available for use again."
                }
                confirmLabel={pendingItem?.isActive ? "Delete" : "Restore"}
                destructive={Boolean(pendingItem?.isActive)}
                isSubmitting={isConfirming}
                onConfirm={confirmToggleDelete}
            />
        </DashboardLayout>
    );
}
