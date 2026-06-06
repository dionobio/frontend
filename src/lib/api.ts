import axios from "axios";
import type { ApiError } from "@/types/api";

export const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: { Accept: "application/json" },
});

// Attach XSRF-TOKEN to mutating requests
api.interceptors.request.use((config) => {
  if (["post", "put", "patch", "delete"].includes(config.method ?? "")) {
    const token = getCookie("XSRF-TOKEN");
    if (token) config.headers["X-XSRF-TOKEN"] = decodeURIComponent(token);
  }
  return config;
});

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? match[2] : null;
}

/** Call before any login/register to prime XSRF-TOKEN cookie */
export async function fetchCsrf() {
  await axios.get("/sanctum/csrf-cookie", { withCredentials: true });
}

export function normalizeError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    return err.response?.data ?? { message: "Network error" };
  }
  return { message: "Unknown error" };
}
