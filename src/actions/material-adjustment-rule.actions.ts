"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import { CreateAdjustmentRule, UpdateAdjustmentRule } from "@/types";

export async function createAdjustmentRule(formData: CreateAdjustmentRule) {
  try {
    await actionFetch("/api/v1/adjustment-rules", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/adjustment-rules");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this adjustment rule."),
    };
  }
}

export async function updateAdjustmentRule(
  id: string,
  formData: UpdateAdjustmentRule,
) {
  try {
    await actionFetch(`/api/v1/adjustment-rules/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/adjustment-rules");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this adjustment rule."),
    };
  }
}

export async function deleteAdjustmentRule(id: string) {
  try {
    await actionFetch(`/api/v1/adjustment-rules/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/adjustment-rules");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this adjustment rule."),
    };
  }
}
