"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";

import { CreateCustomer, UpdateCustomer } from "@/types";

export async function createCustomer(formData: CreateCustomer) {
  try {
    await actionFetch("/api/v1/customers", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/customers");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this customer."),
    };
  }
}

export async function updateCustomer(id: string, formData: UpdateCustomer) {
  try {
    await actionFetch(`/api/v1/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/customers");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this customer."),
    };
  }
}

export async function deleteCustomer(id: string) {
  try {
    await actionFetch(`/api/v1/customers/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/customers");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this customer."),
    };
  }
}

export async function restoreCustomer(id: string) {
  try {
    await actionFetch(`/api/v1/customers/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/customers");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this customer."),
    };
  }
}
