import type { UserRole } from "../types";
import { ApiError, request } from "./http";

export { ApiError };

export interface ApiUser {
  id: number;
  email: string;
  role: UserRole;
}

export async function getMe(): Promise<ApiUser | null> {
  try {
    return await request<ApiUser>("/api/auth/me");
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null; // just not signed in
    throw e;
  }
}

export const login = (email: string, password: string) =>
  request<ApiUser>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (email: string, password: string) =>
  request<ApiUser>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const logout = () =>
  request<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
