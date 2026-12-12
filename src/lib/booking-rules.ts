import type { Booking, EventItem } from "@/types";

export function isEventStarted(event: EventItem, now = new Date()): boolean {
  return new Date(event.dateTime).getTime() <= now.getTime();
}

export function getEventStatus(event: EventItem, now = new Date()): "upcoming" | "started" | "sold-out" {
  if (event.seatsAvailable === 0) return "sold-out";
  if (isEventStarted(event, now)) return "started";
  return "upcoming";
}

export function validateTicketCount(value: string, seatsAvailable: number): string | null {
  if (!value.trim()) return "Enter the number of tickets.";
  const tickets = Number(value);
  if (!Number.isInteger(tickets) || tickets < 1) return "Tickets must be a whole number of at least 1.";
  if (tickets > seatsAvailable) return `Only ${seatsAvailable} seat${seatsAvailable === 1 ? "" : "s"} remain.`;
  return null;
}

export function canCancelBooking(booking: Booking, now = new Date()): boolean {
  return booking.status === "confirmed" && !isEventStarted(booking.event, now);
}
