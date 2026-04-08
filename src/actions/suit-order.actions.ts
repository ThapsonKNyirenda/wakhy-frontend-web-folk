"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import {
  AdjustMaterialLine,
  CreateSuitOrder,
  SubmitMeasurements,
  SuitOrder,
} from "@/types";

function revalidateOrders() {
  revalidatePath("/dashboard/suit-orders");
}

export async function createSuitOrder(formData: CreateSuitOrder) {
  try {
    const order = await actionFetch<SuitOrder>("/api/v1/suit-orders", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create this suit order."),
    };
  }
}

export async function submitOrderMeasurements(formData: SubmitMeasurements) {
  try {
    const order = await actionFetch<SuitOrder>(
      "/api/v1/suit-orders/measurements",
      {
        method: "POST",
        body: JSON.stringify(formData),
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not submit measurements."),
    };
  }
}

export async function generateOrderEstimate(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/generate-estimate`,
      {
        method: "POST",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not generate an estimate."),
    };
  }
}

export async function adjustOrderMaterialLine(
  id: string,
  formData: AdjustMaterialLine,
) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/adjust-material`,
      {
        method: "PUT",
        body: JSON.stringify(formData),
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not adjust this material line."),
    };
  }
}

export async function approveSuitOrder(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/approve`,
      {
        method: "PUT",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not approve this order."),
    };
  }
}

export async function assignSuitOrder(id: string, employeeId: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/assign?employeeId=${encodeURIComponent(employeeId)}`,
      { method: "PUT" },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not assign this order."),
    };
  }
}

export async function startSuitOrder(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/start`,
      {
        method: "PUT",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not start this order."),
    };
  }
}

export async function completeSuitOrder(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/complete`,
      {
        method: "PUT",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not mark this order as complete."),
    };
  }
}

export async function deliverSuitOrder(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/deliver`,
      {
        method: "PUT",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not mark this order as delivered."),
    };
  }
}

export async function cancelSuitOrder(id: string) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/cancel`,
      {
        method: "PUT",
      },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not cancel this order."),
    };
  }
}

export async function recordSuitOrderPayment(id: string, amount: number) {
  try {
    const order = await actionFetch<SuitOrder>(
      `/api/v1/suit-orders/${id}/payment?amount=${encodeURIComponent(String(amount))}`,
      { method: "POST" },
    );
    revalidateOrders();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not record this payment."),
    };
  }
}

export async function deleteSuitOrder(id: string) {
  try {
    await actionFetch(`/api/v1/suit-orders/${id}`, {
      method: "DELETE",
    });
    revalidateOrders();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this order."),
    };
  }
}
