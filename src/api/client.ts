import type { AuthResponse, Booking, EventFilters, EventItem, EventPayload } from "@/types";

const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined) ?? "http://localhost:5000";
const TOKEN_KEY = "event-ticket-token";
const USER_KEY = "event-ticket-user";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Central HTTP wrapper: attaches the stored JWT and redirects to /login on 401.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      `Unable to reach the API server at ${API_URL}. Please ensure the backend is running.`,
      0,
    );
  }
  const body = (await response.json().catch(() => null)) as { message?: string } | T | null;

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredAuth();
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String(body.message)
        : "Something went wrong. Please try again.";
    throw new ApiError(message, response.status);
  }

  return body as T;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser<T>(): T | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(USER_KEY);
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function storeAuth(auth: AuthResponse): void {
  window.localStorage.setItem(TOKEN_KEY, auth.token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
}

export function clearStoredAuth(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

function toQueryString(filters: EventFilters): string {
  const params = new URLSearchParams();
  const entries: Array<[string, string]> = [
    ["name", filters.name],
    ["venue", filters.venue],
    ["category", filters.category],
    ["startDate", filters.startDate],
    ["endDate", filters.endDate],
    ["minPrice", filters.minPrice],
    ["maxPrice", filters.maxPrice],
  ];
  entries.forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
};

export const eventApi = {
  list: (filters?: EventFilters) =>
    request<EventItem[]>(filters ? `/api/events/search${toQueryString(filters)}` : "/api/events"),
  book: (id: string, tickets: number) =>
    request<Booking>(`/api/events/${id}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets }),
    }),
  create: (payload: EventPayload) =>
    request<EventItem>("/api/events", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: EventPayload) =>
    request<EventItem>(`/api/events/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => request<void>(`/api/events/${id}`, { method: "DELETE" }),
  addSeats: (id: string, seats: number) =>
    request<EventItem>(`/api/events/${id}/add-seats`, {
      method: "POST",
      body: JSON.stringify({ seats }),
    }),
};

export const bookingApi = {
  listMine: () => request<Booking[]>("/api/bookings/me"),
  cancel: (id: string) => request<Booking>(`/api/bookings/${id}/cancel`, { method: "POST" }),
};
