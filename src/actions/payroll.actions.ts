"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import {
  CreateEmployeeAdjustment,
  CreatePayrollRule,
  UpdateEmployeeAdjustment,
  UpdatePayrollRule,
} from "@/types";

export async function createPayrollRule(formData: CreatePayrollRule) {
  try {
    await actionFetch("/api/v1/payroll/rules", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this payroll rule."),
    };
  }
}

export async function updatePayrollRule(
  id: string,
  formData: UpdatePayrollRule,
) {
  try {
    await actionFetch(`/api/v1/payroll/rules/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this payroll rule."),
    };
  }
}

export async function deletePayrollRule(id: string) {
  try {
    await actionFetch(`/api/v1/payroll/rules/${id}`, {
      method: "DELETE",
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this payroll rule."),
    };
  }
}

export async function restorePayrollRule(id: string) {
  try {
    await actionFetch(`/api/v1/payroll/rules/${id}/restore`, {
      method: "PUT",
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this payroll rule."),
    };
  }
}

export async function createEmployeeAdjustment(
  formData: CreateEmployeeAdjustment,
) {
  try {
    await actionFetch("/api/v1/payroll/adjustments", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this employee adjustment."),
    };
  }
}

export async function updateEmployeeAdjustment(
  id: string,
  formData: UpdateEmployeeAdjustment,
) {
  try {
    await actionFetch(`/api/v1/payroll/adjustments/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this employee adjustment."),
    };
  }
}

export async function deleteEmployeeAdjustment(id: string) {
  try {
    await actionFetch(`/api/v1/payroll/adjustments/${id}`, {
      method: "DELETE",
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this employee adjustment."),
    };
  }
}

export async function restoreEmployeeAdjustment(id: string) {
  try {
    await actionFetch(`/api/v1/payroll/adjustments/${id}/restore`, {
      method: "PUT",
    });

    revalidatePath("/dashboard/payroll");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(
        error,
        "Could not restore this employee adjustment.",
      ),
    };
  }
}
