import { cookies } from "next/headers";
import { extractApiMessage, unwrapApiData } from "@/lib/api-envelope";
import { API_BASE_URL } from "@/lib/api-config";

async function parseErrorResponse(response: Response): Promise<string> {
  const fallback = `Request failed with status ${response.status}.`;

  try {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const payload = await response.json();
      return extractApiMessage(payload, fallback);
    }

    const text = await response.text();
    return text?.trim() || fallback;
  } catch {
    return fallback;
  }
}

export async function actionFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await parseErrorResponse(response);
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  const payload = await response.json();
  return unwrapApiData<T>(payload);
}

export function toActionError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallbackMessage;
}
