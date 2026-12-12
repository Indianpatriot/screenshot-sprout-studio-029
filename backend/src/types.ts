export type UserRole = "user" | "admin";
export type EventCategory = "concert" | "conference" | "sports" | "theatre";
export type BookingStatus = "confirmed" | "cancelled";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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
