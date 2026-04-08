import axios from "axios";
import Cookies from "js-cookie";
import { extractApiMessage, unwrapApiData } from "@/lib/api-envelope";
import { API_BASE_URL } from "@/lib/api-config";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add the JWT token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    response.data = unwrapApiData(response.data);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const fallback = `Request failed with status ${status || "unknown"}.`;
    const backendMessage = extractApiMessage(error.response?.data, fallback);

    // Handle session expiration (401 Unauthorized)
    if (status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      Cookies.remove("token");
      Cookies.remove("user");
      if (typeof window !== "undefined") {
        window.location.href = "/login?expired=true";
      }
    }

    const normalizedError = new Error(backendMessage);

    return Promise.reject(normalizedError);
  },
);

export default api;
