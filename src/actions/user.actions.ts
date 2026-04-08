"use server";

import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";

import {
  UserRegistration,
  UpdateUser,
  ChangePassword,
  ResetPassword,
  UserRole,
} from "@/types";

export async function registerUser(formData: UserRegistration) {
  try {
    await actionFetch("/api/v1/users/register", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not create the user."),
    };
  }
}

export async function updateUser(id: string, formData: UpdateUser) {
  try {
    await actionFetch(`/api/v1/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update this user."),
    };
  }
}

export async function deleteUser(id: string) {
  try {
    await actionFetch(`/api/v1/users/${id}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not delete this user."),
    };
  }
}

export async function restoreUser(id: string) {
  try {
    await actionFetch(`/api/v1/users/${id}/restore`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not restore this user."),
    };
  }
}

export async function toggleUserLock(id: string, isLocked: boolean) {
  try {
    const action = isLocked ? "unlock" : "lock";
    await actionFetch(`/api/v1/users/${id}/${action}`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(
        error,
        `Could not ${isLocked ? "unlock" : "lock"} this user account.`,
      ),
    };
  }
}

export async function resetUserPassword(id: string, formData: ResetPassword) {
  try {
    await actionFetch(`/api/v1/users/${id}/reset-password`, {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not reset this user's password."),
    };
  }
}

export async function changeUserRole(id: string, role: UserRole) {
  try {
    await actionFetch(`/api/v1/users/${id}/role?role=${role}`, {
      method: "PUT",
    });
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not change the user's role."),
    };
  }
}

// Own Profile actions
export async function updateOwnProfile(formData: UpdateUser) {
  try {
    await actionFetch("/api/v1/users/profile", {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    revalidatePath("/dashboard/profile");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not update your profile."),
    };
  }
}

export async function changeOwnPassword(formData: ChangePassword) {
  try {
    await actionFetch("/api/v1/users/change-password", {
      method: "PUT",
      body: JSON.stringify(formData),
    });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Could not change your password."),
    };
  }
}
