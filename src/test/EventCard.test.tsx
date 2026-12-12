import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventCard } from "@/components/EventCard";
import type { EventItem } from "@/types";

const event: EventItem = {
  id: "1",
  code: "LIVE",
  name: "Live event",
  venue: "Main Hall",
  category: "concert",
  dateTime: "2030-06-15T20:00:00.000Z",
  price: 50,
  seatsAvailable: 10,
};

describe("EventCard", () => {
  it("disables booking for sold-out events", () => {
    render(<EventCard event={{ ...event, seatsAvailable: 0 }} onBook={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("disables booking for events that already started", () => {
    render(
      <EventCard event={{ ...event, dateTime: "2020-06-15T20:00:00.000Z" }} onBook={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Started" })).toBeDisabled();
  });

  it("keeps future events bookable", () => {
    render(<EventCard event={event} onBook={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Book tickets" })).toBeEnabled();
  });
});
