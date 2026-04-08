"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import { CreateMaterialItem, UpdateMaterialItem } from "@/types";

export async function createMaterialItem(formData: CreateMaterialItem) {
  try {
    await actionFetch("/api/v1/material-items", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/material-items");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this material item."),
    };
  }
}

export async function updateMaterialItem(
  id: string,
  formData: UpdateMaterialItem,
) {
  try {
    await actionFetch(`/api/v1/material-items/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/material-items");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this material item."),
    };
  }
}

export async function deleteMaterialItem(id: string) {
  try {
    await actionFetch(`/api/v1/material-items/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/material-items");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this material item."),
    };
  }
}

export async function restoreMaterialItem(id: string) {
  try {
    await actionFetch(`/api/v1/material-items/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/material-items");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this material item."),
    };
  }
}
