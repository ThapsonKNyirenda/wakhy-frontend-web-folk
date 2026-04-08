"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSalaryBand, deleteSalaryBand, updateSalaryBand } from "@/actions/salary-band.actions";
import { CreateSalaryBand, UpdateSalaryBand } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import { Plus, Search, Edit2, Trash2, Tag, FileText, ShieldAlert } from "lucide-react";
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

const supportedCurrencies = ["USD", "ZMW", "MWK", "EUR", "GBP", "ZAR"] as const;

const formatNumberInput = (value: string) => {
  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "");
  if (!cleaned) return "";

  const [integerPartRaw, decimalPart] = cleaned.split(".");
  const integerPart = integerPartRaw === "" ? "0" : integerPartRaw;
  const formattedInteger = Number(integerPart).toLocaleString("en-US");

  if (decimalPart !== undefined) {
    return `${formattedInteger}.${decimalPart.slice(0, 2)}`;
  }

  return formattedInteger;
};

const parseFormattedAmount = (value: string) => {
  const numeric = Number(value.replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
};

interface SalaryBand {
  id: string;
  code: string;
  name: string;
  description: string;
  amount: number;
  currency: string;
  isActive: boolean;
  dateCreated: string;
  createdByName: string;
}

interface SalaryBandsViewProps {
  initialBands: SalaryBand[];
  totalPages: number;
  currentPage: number;
  errorMessage?: string;
}

export default function SalaryBandsView({ initialBands, totalPages, currentPage, errorMessage }: SalaryBandsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedBand, setSelectedBand] = useState<SalaryBand | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SalaryBand | null>(null);
  const [amountInput, setAmountInput] = useState("");

  const [form, setForm] = useState<CreateSalaryBand>({
    code: "",
    name: "",
    description: "",
    amount: 0,
    currency: "USD",
  });

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: form.currency || "USD",
      }),
    [form.currency],
  );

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
      router.push(`/dashboard/salary-bands?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/dashboard/salary-bands?${params.toString()}`);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await createSalaryBand(form);
    if (result.success) {
      toast.success("Salary band created successfully.");
      setIsAddOpen(false);
      setForm({ code: "", name: "", description: "", amount: 0, currency: "USD" });
      setAmountInput("");
      router.refresh();
    } else {
      toast.error(result.error || "Could not create salary band.");
    }
    setIsSubmitting(false);
  };

  const openEditModal = (band: SalaryBand) => {
    setSelectedBand(band);
    setForm({
      code: band.code,
      name: band.name,
      description: band.description || "",
      amount: band.amount || 0,
      currency: band.currency || "USD",
    });
    setAmountInput(formatNumberInput(String(band.amount || "")));
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBand) return;
    setIsSubmitting(true);

    const updateData: UpdateSalaryBand = {
      code: form.code,
      name: form.name,
      description: form.description,
      amount: form.amount,
      currency: form.currency,
    };

    const result = await updateSalaryBand(selectedBand.id, updateData);
    if (result.success) {
      toast.success("Salary band updated successfully.");
      setIsEditOpen(false);
      setSelectedBand(null);
      router.refresh();
    } else {
      toast.error(result.error || "Could not update salary band.");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (band: SalaryBand) => {
    setPendingDelete(band);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setIsConfirming(true);
    const result = await deleteSalaryBand(pendingDelete.id);
    if (result.success) {
      toast.success("Salary band deleted successfully.");
      router.refresh();
    } else {
      toast.error(result.error || "Could not delete salary band.");
    }
    setIsConfirming(false);
    setPendingDelete(null);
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
            <h1 className="page-title text-2xl tracking-tight">Salary bands</h1>
            <p className="text-muted-foreground">Define compensation levels used for payroll and employee assignments.</p>
          </div>
          <Button onClick={() => {
            setForm({ code: "", name: "", description: "", amount: 0, currency: "USD" });
            setAmountInput("");
            setIsAddOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" /> Create salary band
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex gap-3 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by band code or name..."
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
                  <th className="h-12 px-4 text-left align-middle font-medium w-50">Band Name & Code</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Description</th>
                  <th className="h-12 px-4 text-left align-middle font-medium w-37.5">Base Amount</th>
                  <th className="h-12 px-4 text-right align-middle font-medium w-30">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialBands.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="h-24 text-center text-muted-foreground">
                      No salary bands found.
                    </td>
                  </tr>
                ) : (
                  initialBands.map((band) => (
                    <tr key={band.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <Tag className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">{band.name}</span>
                            <span className="text-xs font-mono text-muted-foreground">{band.code}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-muted-foreground">
                        <div className="flex items-start gap-2 max-w-100">
                          <FileText className="w-4 h-4 mt-0.5 opacity-50 shrink-0" />
                          <span className="line-clamp-2">{band.description || "No description provided."}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="font-medium">
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: band.currency || "USD" }).format(Number(band.amount || 0))}
                        </div>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(band)}>
                            <Edit2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(band)}>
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
              Showing page {currentPage + 1} of {totalPages || 1}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => handlePageChange(currentPage - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => handlePageChange(currentPage + 1)}>Next</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Salary Band Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Add Salary Band</DialogTitle>
            <DialogDescription>
              Define a new compensation structure for your organization.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Band Code</Label>
                <Input
                  id="code"
                  placeholder="e.g. SB-1"
                  required
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Base Amount</Label>
                <Input
                  id="amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  required
                  value={amountInput}
                  onChange={e => {
                    const formatted = formatNumberInput(e.target.value);
                    setAmountInput(formatted);
                    setForm({ ...form, amount: parseFormattedAmount(formatted) });
                  }}
                />
                <p className="text-xs text-muted-foreground">Preview: {currencyFormatter.format(Number(form.amount || 0))}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={form.currency}
                onValueChange={(value) =>
                  setForm({ ...form, currency: value ?? "USD" })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {supportedCurrencies.map((currencyCode) => (
                    <SelectItem key={currencyCode} value={currencyCode}>{currencyCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Band Name</Label>
              <Input
                id="name"
                placeholder="e.g. Manager Entry"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Details about this salary band..."
                className="min-h-25"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create salary band"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Salary Band Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Edit Salary Band</DialogTitle>
            <DialogDescription>
              Update the details for this compensation structure.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editCode">Band Code</Label>
                <Input
                  id="editCode"
                  placeholder="e.g. SB-1"
                  required
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editAmount">Base Amount</Label>
                <Input
                  id="editAmount"
                  inputMode="decimal"
                  placeholder="0.00"
                  required
                  value={amountInput}
                  onChange={e => {
                    const formatted = formatNumberInput(e.target.value);
                    setAmountInput(formatted);
                    setForm({ ...form, amount: parseFormattedAmount(formatted) });
                  }}
                />
                <p className="text-xs text-muted-foreground">Preview: {currencyFormatter.format(Number(form.amount || 0))}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editCurrency">Currency</Label>
              <Select
                value={form.currency}
                onValueChange={(value) =>
                  setForm({ ...form, currency: value ?? "USD" })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {supportedCurrencies.map((currencyCode) => (
                    <SelectItem key={currencyCode} value={currencyCode}>{currencyCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editName">Band Name</Label>
              <Input
                id="editName"
                placeholder="e.g. Manager Entry"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editDescription">Description</Label>
              <Textarea
                id="editDescription"
                placeholder="Details about this salary band..."
                className="min-h-25"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete salary band"
        description={`The salary band '${pendingDelete?.code || ""}' will be soft-deleted and can be restored by an administrator.`}
        confirmLabel="Delete"
        destructive
        isSubmitting={isConfirming}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
