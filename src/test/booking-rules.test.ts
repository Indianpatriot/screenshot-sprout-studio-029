import { describe, expect, it } from "vitest";
import { canCancelBooking, getEventStatus, validateTicketCount } from "@/lib/booking-rules";
import type { Booking, EventItem } from "@/types";

const futureEvent: EventItem = {
  id: "1",
  code: "FUTURE",
  name: "Future event",
  venue: "Hall",
  category: "concert",
  dateTime: "2030-06-15T20:00:00.000Z",
  price: 45,
  seatsAvailable: 20,
};
const pastEvent: EventItem = { ...futureEvent, dateTime: "2020-06-15T20:00:00.000Z" };
const confirmedBooking: Booking = {
  id: "booking-1",
  event: futureEvent,
  tickets: 2,
  totalPrice: 90,
  bookedAt: "2030-01-01T10:00:00.000Z",
  status: "confirmed",
};

describe("booking rules", () => {
  it("accepts whole ticket counts within the available seats", () => {
    expect(validateTicketCount("3", 4)).toBeNull();
  });

  it("rejects fractional, empty, and over-capacity ticket counts", () => {
    expect(validateTicketCount("", 4)).toContain("Enter");
    expect(validateTicketCount("1.5", 4)).toContain("whole number");
    expect(validateTicketCount("5", 4)).toContain("Only 4");
  });

  it("reports sold-out and started events before checking availability", () => {
    expect(getEventStatus({ ...futureEvent, seatsAvailable: 0 })).toBe("sold-out");
    expect(getEventStatus(pastEvent)).toBe("started");
  });

  it("only allows confirmed bookings for future events to be cancelled", () => {
    expect(canCancelBooking(confirmedBooking)).toBe(true);
    expect(canCancelBooking({ ...confirmedBooking, status: "cancelled" })).toBe(false);
    expect(canCancelBooking({ ...confirmedBooking, event: pastEvent })).toBe(false);
  });
});
