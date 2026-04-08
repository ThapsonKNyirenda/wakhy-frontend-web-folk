"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { actionFetch, toActionError } from "@/actions/action-utils";
import { LoginRequest, UserRegistration } from "@/types";

interface LoginResponse {
  accessToken: string;
}

type SetupRequest = Omit<UserRegistration, "role">;

export async function loginAction(credentials: LoginRequest) {
  try {
    const data = await actionFetch<LoginResponse>("/api/v1/users/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    const cookieStore = await cookies();

    // Set server-side cookies for one day.
    cookieStore.set("token", data.accessToken, {
      maxAge: 60 * 60 * 24,
      path: "/",
    });
    cookieStore.set("user", JSON.stringify(data), {
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Unable to sign in right now."),
    };
  }
}

export async function setupAction(registrationData: SetupRequest) {
  try {
    await actionFetch("/api/v1/users/setup", {
      method: "POST",
      body: JSON.stringify(registrationData),
    });

    // Auto-login after setup to establish the first authenticated session.
    const loginData = await actionFetch<LoginResponse>("/api/v1/users/login", {
      method: "POST",
      body: JSON.stringify({
        username: registrationData.username,
        password: registrationData.password,
      }),
    });
    const cookieStore = await cookies();

    cookieStore.set("token", loginData.accessToken, {
      maxAge: 60 * 60 * 24,
      path: "/",
    });
    cookieStore.set("user", JSON.stringify(loginData), {
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: toActionError(error, "Unable to complete setup right now."),
    };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  cookieStore.delete("user");
  revalidatePath("/");
}
