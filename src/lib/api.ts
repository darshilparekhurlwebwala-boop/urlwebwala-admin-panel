export const apiConfig = {
  baseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "",
} as const;

export interface ApiErrorShape {
  message: string;
  status?: number;
  fields?: Record<string, string>;
}

export class ApiError extends Error implements ApiErrorShape {
  status?: number;
  fields?: Record<string, string>;

  constructor(message: string, status?: number, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: object;
  signal?: AbortSignal;
}

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("urlwebwala_admin_token");
}

function handleExpiredSession() {
  if (typeof window === "undefined") return;
  if (getAuthToken() === "demo-admin-session") return;
  localStorage.removeItem("urlwebwala_admin_token");
  localStorage.removeItem("urlwebwala_admin_user");
  sessionStorage.setItem("urlwebwala_auth_notice", "Your session has expired. Please log in again.");
  const returnUrl = `${window.location.pathname}${window.location.search}`;
  window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl =
    apiConfig.baseUrl ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost");
  const url = new URL(
    path.replace(/^\//, ""),
    `${baseUrl.replace(/\/$/, "")}/`,
  );
  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
    });
  }

  const headers = new Headers(options.headers);
  const token = getAuthToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  const response = await fetch(url.toString(), {
    ...options,
    headers,
    body,
  });

  if (response.status === 401) handleExpiredSession();

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    if (typeof payload === "object" && payload !== null) {
      const record = payload as Record<string, unknown>;
      const message =
        (typeof record.message === "string" && record.message) ||
        (typeof record.error === "string" && record.error) ||
        "Request failed";
      const fields =
        typeof record.errors === "object" && record.errors !== null
          ? (record.errors as Record<string, string>)
          : undefined;
      throw new ApiError(message, response.status, fields);
    }
    throw new ApiError(typeof payload === "string" ? payload : "Request failed", response.status);
  }

  if (payload === null) return undefined as T;
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
