import { API_BASE_URL } from "./constants";
import { getToken } from "./auth";
import { SessionData } from "./types";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

const REQUEST_TIMEOUT_MS = 12000;
const GET_CACHE_TTL_MS = 15000;
const getCache = new Map<string, { expiresAt: number; data: unknown }>();
const inflightGetRequests = new Map<string, Promise<unknown>>();

async function request<T>(
  path: string,
  method: HttpMethod,
  body?: unknown,
  authenticated = true
): Promise<T> {
  const isGet = method === "GET";
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  const token = authenticated ? getToken() : null;

  if (authenticated) {
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const cacheKey = isGet ? `${token ?? "public"}:${path}` : null;

  if (cacheKey) {
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }

    const inflight = inflightGetRequests.get(cacheKey);
    if (inflight) {
      return (await inflight) as T;
    }
  } else {
    getCache.clear();
  }

  const execute = async (): Promise<T> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message =
          (errorBody as { message?: string | string[] }).message ??
          "Unexpected API error";
        throw new Error(Array.isArray(message) ? message.join(", ") : message);
      }

      if (response.status === 204) {
        return {} as T;
      }

      const data = (await response.json()) as T;

      if (cacheKey) {
        getCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + GET_CACHE_TTL_MS
        });
      }

      return data;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error("Request timed out. Please try again.");
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  if (cacheKey) {
    const pending = execute().finally(() => {
      inflightGetRequests.delete(cacheKey);
    });
    inflightGetRequests.set(cacheKey, pending);
    return (await pending) as T;
  }

  return execute();
}

export const api = {
  auth: {
    register: (payload: unknown) =>
      request<SessionData>("/auth/register", "POST", payload, false),
    login: (payload: unknown) =>
      request<SessionData>("/auth/login", "POST", payload, false),
    profile: () => request("/auth/profile", "GET")
  },
  donors: {
    myProfile: () => request("/donors/me/profile", "GET"),
    myHistory: () => request("/donors/me/history", "GET"),
    updateMyProfile: (payload: unknown) =>
      request("/donors/me/profile", "PATCH", payload),
    list: (query = "") => request(`/donors${query}`, "GET")
  },
  hospitals: {
    myProfile: () => request("/hospitals/me/profile", "GET"),
    updateMyProfile: (payload: unknown) =>
      request("/hospitals/me/profile", "PATCH", payload),
    myRequests: () => request("/hospitals/me/requests", "GET")
  },
  bloodUnits: {
    availability: (query = "") => request(`/blood-units/availability${query}`, "GET"),
    list: () => request("/blood-units", "GET"),
    expiringSoon: () => request("/blood-units/expiring-soon", "GET")
  },
  requests: {
    list: () => request("/requests", "GET"),
    create: (payload: unknown) => request("/requests", "POST", payload),
    approve: (id: number) => request(`/requests/${id}/approve`, "PATCH"),
    reject: (id: number, payload?: unknown) =>
      request(`/requests/${id}/reject`, "PATCH", payload),
    fulfill: (id: number) => request(`/requests/${id}/fulfill`, "PATCH")
  },
  alerts: {
    list: () => request("/alerts", "GET"),
    active: () => request("/alerts/active", "GET"),
    create: (payload: unknown) => request("/alerts", "POST", payload)
  },
  reports: {
    stockSummary: () => request("/reports/stock-summary", "GET"),
    donationSummary: () => request("/reports/donation-summary", "GET"),
    requestSummary: () => request("/reports/request-summary", "GET"),
    expirySummary: () => request("/reports/expiry-summary", "GET")
  },
  users: {
    list: () => request("/users", "GET"),
    update: (id: number, payload: unknown) => request(`/users/${id}`, "PATCH", payload)
  },
  locations: {
    list: () => request("/locations", "GET"),
    create: (payload: unknown) => request("/locations", "POST", payload),
    update: (id: number, payload: unknown) =>
      request(`/locations/${id}`, "PATCH", payload)
  },
  audit: {
    list: () => request("/audit-logs", "GET")
  }
};
