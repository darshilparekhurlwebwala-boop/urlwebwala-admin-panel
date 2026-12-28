import { api, apiConfig } from "@/lib/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    if (!apiConfig.baseUrl) {
      return {
        token: "demo-admin-session",
        user: {
          id: "demo-admin",
          name: "Admin",
          email: payload.email,
          role: "admin",
        },
      };
    }
    return api.post<AuthResponse>("/auth/login", payload);
  },
  signup: async (payload: LoginPayload & { name: string }): Promise<AuthResponse> => {
    if (!apiConfig.baseUrl) {
      return {
        token: "demo-admin-session",
        user: {
          id: "demo-admin",
          name: payload.name,
          email: payload.email,
          role: "admin",
        },
      };
    }
    return api.post<AuthResponse>("/auth/signup", payload);
  },
  logout: () => api.post<undefined>("/auth/logout").catch(() => undefined),
};

export function saveSession(response: AuthResponse) {
  localStorage.setItem("urlwebwala_admin_token", response.token);
  localStorage.setItem("urlwebwala_admin_user", JSON.stringify(response.user));
}

export function clearSession() {
  localStorage.removeItem("urlwebwala_admin_token");
  localStorage.removeItem("urlwebwala_admin_user");
}

export function getSessionUser(): AuthUser | null {
  const value = localStorage.getItem("urlwebwala_admin_user");
  if (!value) return null;
  try {
    return JSON.parse(value) as AuthUser;
  } catch {
    return null;
  }
}
