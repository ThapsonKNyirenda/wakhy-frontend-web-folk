"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";

import { CreateEmployee, UpdateEmployee } from "@/types";

export async function enlistEmployee(formData: CreateEmployee) {
  try {
    await actionFetch("/api/v1/employees", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create the employee."),
    };
  }
}

export async function updateEmployee(id: string, formData: UpdateEmployee) {
  try {
    await actionFetch(`/api/v1/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this employee."),
    };
  }
}

export async function terminateEmployee(id: string) {
  try {
    await actionFetch(`/api/v1/employees/${id}/terminate`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not terminate this employee."),
    };
  }
}

export async function suspendEmployee(id: string) {
  try {
    await actionFetch(`/api/v1/employees/${id}/suspend`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not suspend this employee."),
    };
  }
}

export async function reactivateEmployee(id: string) {
  try {
    await actionFetch(`/api/v1/employees/${id}/reactivate`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not reactivate this employee."),
    };
  }
}

export async function restoreEmployee(id: string) {
  try {
    await actionFetch(`/api/v1/employees/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/employees");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this employee."),
    };
  }
}
