export const EVENT_CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export type UserRole = "user" | "admin";
export type BookingStatus = "confirmed" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface EventItem {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface Booking {
  id: string;
  event: EventItem;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
}

export interface EventFilters {
  name: string;
  venue: string;
  category: EventCategory | "";
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

export interface EventPayload {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface ApiErrorShape {
  message: string;
}
