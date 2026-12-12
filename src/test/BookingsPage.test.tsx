import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bookingApi } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { BookingsPage } from "@/pages/BookingsPage";
import type { Booking, EventItem } from "@/types";
import type { ReactNode } from "react";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useLocation: () => ({ pathname: "/my-bookings" }),
  useNavigate: () => vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const futureEvent: EventItem = {
  id: "e1",
  code: "CONF-30",
  name: "Future Summit",
  venue: "Grand Hall",
  category: "conference",
  dateTime: "2030-06-15T20:00:00.000Z",
  price: 75,
  seatsAvailable: 40,
};

const pastEvent: EventItem = {
  ...futureEvent,
  id: "e2",
  code: "PAST-20",
  name: "Past Gala",
  dateTime: "2020-06-15T20:00:00.000Z",
};

const bookings: Booking[] = [
  {
    id: "b1",
    event: futureEvent,
    tickets: 2,
    totalPrice: 150,
    bookedAt: "2026-01-10T14:30:00.000Z",
    status: "confirmed",
  },
  {
    id: "b2",
    event: { ...futureEvent, id: "e3", code: "CANC-30", name: "Cancelled Concert" },
    tickets: 1,
    totalPrice: 75,
    bookedAt: "2026-01-08T10:00:00.000Z",
    status: "cancelled",
  },
  {
    id: "b3",
    event: pastEvent,
    tickets: 3,
    totalPrice: 225,
    bookedAt: "2020-06-01T10:00:00.000Z",
    status: "confirmed",
  },
];

describe("BookingsPage", () => {
  beforeEach(() => {
    mockedUseAuth.mockReturnValue({
      user: { id: "u1", name: "Alex", email: "alex@example.com", role: "user" },
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows Cancel button only for confirmed upcoming bookings and displays bookedAt", async () => {
    vi.spyOn(bookingApi, "listMine").mockResolvedValue(bookings);

    render(<BookingsPage />);

    expect(await screen.findByText("Future Summit")).toBeInTheDocument();
    expect(screen.getByText("Past Gala")).toBeInTheDocument();
    expect(screen.getAllByText("Booked at")).toHaveLength(3);

    const cancelButtons = screen.getAllByRole("button", { name: "Cancel booking" });
    expect(cancelButtons).toHaveLength(1);
  });
});
