"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createCustomer, deleteCustomer, updateCustomer } from "@/actions/customer.actions";
import { CreateCustomer, UpdateCustomer } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import { UserPlus, Search, Edit2, Trash2, Building, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  company: string;
  address: string;
  city: string;
  notes: string;
  dateCreated: string;
}

interface CustomersViewProps {
  initialCustomers: Customer[];
  totalPages: number;
  currentPage: number;
  errorMessage?: string;
}

export default function CustomersView({ initialCustomers, totalPages, currentPage, errorMessage }: CustomersViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<CreateCustomer>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    company: "",
    address: "",
    city: "",
    notes: "",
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
      router.push(`/dashboard/customers?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/dashboard/customers?${params.toString()}`);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await createCustomer(form);
    if (result.success) {
      toast.success("Customer created successfully.");
      setIsAddOpen(false);
      setForm({ firstName: "", lastName: "", email: "", phoneNumber: "", company: "", address: "", city: "", notes: "" });
      router.refresh();
    } else {
      toast.error(result.error || "Could not create customer.");
    }
    setIsSubmitting(false);
  };

  const openEditModal = (cust: Customer) => {
    setSelectedCust(cust);
    setForm({
      firstName: cust.firstName,
      lastName: cust.lastName,
      email: cust.email || "",
      phoneNumber: cust.phoneNumber || "",
      company: cust.company || "",
      address: cust.address || "",
      city: cust.city || "",
      notes: cust.notes || ""
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCust) return;
    setIsSubmitting(true);

    const updateData: UpdateCustomer = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phoneNumber: form.phoneNumber,
      company: form.company,
      address: form.address,
      city: form.city,
      notes: form.notes
    };

    const result = await updateCustomer(selectedCust.id, updateData);
    if (result.success) {
      toast.success("Customer updated successfully.");
      setIsEditOpen(false);
      setSelectedCust(null);
      router.refresh();
    } else {
      toast.error(result.error || "Could not update customer.");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setPendingDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;

    setIsConfirming(true);
    const result = await deleteCustomer(pendingDeleteId);
    if (result.success) {
      toast.success("Customer deleted successfully.");
      router.refresh();
    } else {
      toast.error(result.error || "Could not delete customer.");
    }
    setIsConfirming(false);
    setPendingDeleteId(null);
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
            <h1 className="page-title text-2xl tracking-tight">Customers</h1>
            <p className="text-muted-foreground">Manage customer profiles, contact details, and organization data.</p>
          </div>
          <Button onClick={() => {
            setForm({ firstName: "", lastName: "", email: "", phoneNumber: "", company: "", address: "", city: "", notes: "" });
            setIsAddOpen(true);
          }}>
            <UserPlus className="w-4 h-4 mr-2" /> Create customer
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex gap-3 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or company..."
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
                  <th className="h-12 px-4 text-left align-middle font-medium">Customer Details</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Company</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Contact</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Location</th>
                  <th className="h-12 px-4 text-right align-middle font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="h-24 text-center text-muted-foreground">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  initialCustomers.map((cust) => (
                    <tr key={cust.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-xs">
                            {cust.firstName?.charAt(0) || '—'}{cust.lastName?.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium">{cust.fullName || `${cust.firstName} ${cust.lastName}`}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-muted-foreground" />
                          <span>{cust.company || "—"}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center text-xs">
                            <Mail className="w-3 h-3 mr-1 text-muted-foreground" />
                            {cust.email || "—"}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Phone className="w-3 h-3 mr-1 text-muted-foreground" />
                            {cust.phoneNumber || "—"}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-2 text-xs">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="truncate max-w-37.5">{cust.city || "—"}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(cust)}>
                            <Edit2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(cust.id)}>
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

      {/* Add Customer Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-150 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription>
              Enter the details to register a new customer in the system.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={form.notes}
                className="min-h-24"
                placeholder="Add customer notes, reminders, or important account context..."
                onChange={e => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create customer"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Customer Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-150 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription>
              Update the customer detail information.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editFirstName">First Name</Label>
                <Input id="editFirstName" required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editLastName">Last Name</Label>
                <Input id="editLastName" required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editCompany">Company</Label>
                <Input id="editCompany" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCity">City</Label>
                <Input id="editCity" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editEmail">Email</Label>
                <Input id="editEmail" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPhone">Phone Number</Label>
                <Input id="editPhone" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editAddress">Address</Label>
              <Input id="editAddress" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editNotes">Notes</Label>
              <Textarea
                id="editNotes"
                value={form.notes}
                className="min-h-24"
                placeholder="Update customer notes, reminders, or important account context..."
                onChange={e => setForm({ ...form, notes: e.target.value })}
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
        open={Boolean(pendingDeleteId)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
        title="Delete customer"
        description="This customer record will be soft-deleted and can be restored by an administrator."
        confirmLabel="Delete"
        destructive
        isSubmitting={isConfirming}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
