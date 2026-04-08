"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";

import { CreateSalaryBand, UpdateSalaryBand } from "@/types";

export async function createSalaryBand(formData: CreateSalaryBand) {
  try {
    await actionFetch("/api/v1/salary-bands", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/salary-bands");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this salary band."),
    };
  }
}

export async function updateSalaryBand(id: string, formData: UpdateSalaryBand) {
  try {
    await actionFetch(`/api/v1/salary-bands/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/salary-bands");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this salary band."),
    };
  }
}

export async function deleteSalaryBand(id: string) {
  try {
    await actionFetch(`/api/v1/salary-bands/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/salary-bands");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this salary band."),
    };
  }
}

export async function restoreSalaryBand(id: string) {
  try {
    await actionFetch(`/api/v1/salary-bands/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/salary-bands");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this salary band."),
    };
  }
}
