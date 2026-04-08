"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import {
  CreateComponentMaterialTemplate,
  CreateSuitType,
  CreateSuitTypeComponent,
  UpdateSuitType,
} from "@/types";

export async function createSuitType(formData: CreateSuitType) {
  try {
    await actionFetch("/api/v1/suit-types", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this suit type."),
    };
  }
}

export async function updateSuitType(id: string, formData: UpdateSuitType) {
  try {
    await actionFetch(`/api/v1/suit-types/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this suit type."),
    };
  }
}

export async function deleteSuitType(id: string) {
  try {
    await actionFetch(`/api/v1/suit-types/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this suit type."),
    };
  }
}

export async function addSuitTypeComponent(formData: CreateSuitTypeComponent) {
  try {
    await actionFetch("/api/v1/suit-types/components", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not add this component."),
    };
  }
}

export async function removeSuitTypeComponent(
  suitTypeId: string,
  componentId: string,
) {
  try {
    await actionFetch(
      `/api/v1/suit-types/${suitTypeId}/components/${componentId}`,
      {
        method: "DELETE",
      },
    );
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not remove this component."),
    };
  }
}

export async function addMaterialTemplate(
  formData: CreateComponentMaterialTemplate,
) {
  try {
    await actionFetch("/api/v1/suit-types/components/material-templates", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not add this material template."),
    };
  }
}

export async function removeMaterialTemplate(
  suitTypeId: string,
  templateId: string,
) {
  try {
    await actionFetch(
      `/api/v1/suit-types/${suitTypeId}/material-templates/${templateId}`,
      {
        method: "DELETE",
      },
    );
    revalidatePath("/dashboard/suit-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not remove this material template."),
    };
  }
}
