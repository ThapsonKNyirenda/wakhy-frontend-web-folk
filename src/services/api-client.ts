import { cookies } from "next/headers";
import { extractApiMessage, unwrapApiData } from "@/lib/api-envelope";
import { API_BASE_URL } from "@/lib/api-config";

async function getErrorMessage(response: Response, endpoint: string) {
  const fallback = `Request to ${endpoint} failed with status ${response.status}.`;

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

export async function serverFetch<T = unknown>(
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
    throw new Error(await getErrorMessage(response, endpoint));
  }

  if (response.status === 204) {
    return null as T;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return null as T;
  }

  const payload = await response.json();
  return unwrapApiData<T>(payload);
}
