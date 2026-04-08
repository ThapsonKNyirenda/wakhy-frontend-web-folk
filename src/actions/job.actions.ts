"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";

import { CreateJob, UpdateJob } from "@/types";

export async function createJob(formData: CreateJob) {
  try {
    await actionFetch("/api/v1/jobs", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/jobs");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this job role."),
    };
  }
}

export async function updateJob(id: string, formData: UpdateJob) {
  try {
    await actionFetch(`/api/v1/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/jobs");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this job role."),
    };
  }
}

export async function deleteJob(id: string) {
  try {
    await actionFetch(`/api/v1/jobs/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/jobs");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this job role."),
    };
  }
}

export async function restoreJob(id: string) {
  try {
    await actionFetch(`/api/v1/jobs/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/jobs");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this job role."),
    };
  }
}
