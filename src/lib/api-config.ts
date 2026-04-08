const DEFAULT_API_BASE_URL = "http://145.223.88.54:8055";

function trimTrailingSlash(url: string) {
  return url.replace(/\/+$/, "");
}

export const API_BASE_URL = trimTrailingSlash(
  process.env.NEXT_PUBLIC_API_URL ||
    process.env.API_BASE_URL ||
    DEFAULT_API_BASE_URL,
);
