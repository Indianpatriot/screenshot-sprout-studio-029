import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { eventApi } from "@/api/client";
import { BookModal } from "@/components/BookModal";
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

afterEach(() => vi.restoreAllMocks());

describe("BookModal", () => {
  it("shows validation before calling the booking API", () => {
    const book = vi.spyOn(eventApi, "book");
    render(<BookModal event={event} onClose={vi.fn()} onBooked={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Number of tickets"), { target: { value: "11" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Only 10 seats remain");
    expect(book).not.toHaveBeenCalled();
  });

  it("calculates a live total and submits valid ticket counts", async () => {
    vi.spyOn(eventApi, "book").mockResolvedValue({
      id: "b1",
      event,
      tickets: 2,
      totalPrice: 100,
      bookedAt: "2030-01-01",
      status: "confirmed",
    });
    const onBooked = vi.fn();
    render(<BookModal event={event} onClose={vi.fn()} onBooked={onBooked} />);
    fireEvent.change(screen.getByLabelText("Number of tickets"), { target: { value: "2" } });
    expect(screen.getByText("₹100.00")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(await screen.findByText("Confirming...")).toBeInTheDocument();
  });
});
