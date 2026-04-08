"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createJob, deleteJob, updateJob } from "@/actions/job.actions";
import { CreateJob, UpdateJob } from "@/types";
import DashboardLayout from "@/components/dashboard/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmActionDialog } from "@/components/ui/confirm-action-dialog";
import { toast } from "sonner";
import { Briefcase, Plus, Search, Edit2, Trash2, FileText, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Job {
  id: string;
  title: string;
  description: string;
}

interface JobsViewProps {
  initialJobs: Job[];
  totalPages: number;
  currentPage: number;
  errorMessage?: string;
}

export default function JobsView({ initialJobs, totalPages, currentPage, errorMessage }: JobsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Job | null>(null);

  const [form, setForm] = useState<CreateJob>({
    title: "",
    description: "",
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
      router.push(`/dashboard/jobs?${params.toString()}`);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchQuery, searchParams, router]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/dashboard/jobs?${params.toString()}`);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await createJob(form);
    if (result.success) {
      toast.success("Job role created successfully.");
      setIsAddOpen(false);
      setForm({ title: "", description: "" });
      router.refresh();
    } else {
      toast.error(result.error || "Could not create job role.");
    }
    setIsSubmitting(false);
  };

  const openEditModal = (job: Job) => {
    setSelectedJob(job);
    setForm({
      title: job.title,
      description: job.description || "",
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setIsSubmitting(true);

    const updateData: UpdateJob = {
      title: form.title,
      description: form.description,
    };

    const result = await updateJob(selectedJob.id, updateData);
    if (result.success) {
      toast.success("Job role updated successfully.");
      setIsEditOpen(false);
      setSelectedJob(null);
      router.refresh();
    } else {
      toast.error(result.error || "Could not update job role.");
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string, title: string) => {
    setPendingDelete({ id, title, description: "" });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setIsConfirming(true);
    const result = await deleteJob(pendingDelete.id);
    if (result.success) {
      toast.success("Job role deleted successfully.");
      router.refresh();
    } else {
      toast.error(result.error || "Could not delete job role.");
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
            <h1 className="page-title text-2xl tracking-tight">Job roles</h1>
            <p className="text-muted-foreground">Define and manage official roles used in employee assignments.</p>
          </div>
          <Button onClick={() => {
            setForm({ title: "", description: "" });
            setIsAddOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" /> Create role
          </Button>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <div className="flex gap-3 max-w-md w-full">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title..."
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
                  <th className="h-12 px-4 text-left align-middle font-medium w-62.5">Designation Title</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">Description</th>
                  <th className="h-12 px-4 text-right align-middle font-medium w-37.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialJobs.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="h-24 text-center text-muted-foreground">
                      No designations found.
                    </td>
                  </tr>
                ) : (
                  initialJobs.map((job) => (
                    <tr key={job.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-foreground">{job.title}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-muted-foreground">
                        <div className="flex items-start gap-2 max-w-125">
                          <FileText className="w-4 h-4 mt-0.5 opacity-50 shrink-0" />
                          <span className="line-clamp-2">{job.description || "No description provided."}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(job)}>
                            <Edit2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(job.id, job.title)}>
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

      {/* Add Job Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Add Job Designation</DialogTitle>
            <DialogDescription>
              Create a new organizational role or position.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g. Senior Tailor"
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description of the role's responsibilities..."
                className="min-h-25"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating..." : "Create role"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Job Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle>Edit Job Designation</DialogTitle>
            <DialogDescription>
              Update the details for this organizational role.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="editTitle">Title</Label>
              <Input
                id="editTitle"
                placeholder="e.g. Senior Tailor"
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editDescription">Description</Label>
              <Textarea
                id="editDescription"
                placeholder="Description of the role's responsibilities..."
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
        title="Delete job role"
        description={`The role '${pendingDelete?.title || ""}' will be soft-deleted and can be restored by an administrator.`}
        confirmLabel="Delete"
        destructive
        isSubmitting={isConfirming}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
