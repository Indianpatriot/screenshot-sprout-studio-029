import type { DatabaseSync } from "node:sqlite";
import { Router } from "express";
import { runInTransaction } from "../db/database.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import type { Booking, BookingStatus, EventCategory } from "../types.js";

interface JoinedBookingRow {
  bookingId: string;
  userId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  eventId: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function toBooking(row: JoinedBookingRow): Booking {
  return {
    id: row.bookingId,
    tickets: row.tickets,
    totalPrice: row.totalPrice,
    bookedAt: row.bookedAt,
    status: row.status,
    event: {
      id: row.eventId,
      code: row.code,
      name: row.name,
      venue: row.venue,
      category: row.category,
      dateTime: row.dateTime,
      price: row.price,
      seatsAvailable: row.seatsAvailable,
    },
  };
}

export function createBookingsRouter(db: DatabaseSync): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/me", (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT
          b.id as bookingId, b.userId, b.tickets, b.totalPrice, b.bookedAt, b.status,
          e.id as eventId, e.code, e.name, e.venue, e.category, e.dateTime, e.price, e.seatsAvailable
        FROM bookings b
        JOIN events e ON e.id = b.eventId
        WHERE b.userId = ?
        ORDER BY b.bookedAt DESC`,
      )
      .all(req.user!.id) as unknown as JoinedBookingRow[];

    res.json(rows.map(toBooking));
  });

  router.post("/:id/cancel", (req: AuthenticatedRequest, res) => {
    const bookingId = req.params.id as string;
    const userId = req.user!.id;

    try {
      const updated = runInTransaction(db, (): Booking => {
        const row = db
          .prepare(
            `SELECT
              b.id as bookingId, b.userId, b.tickets, b.totalPrice, b.bookedAt, b.status,
              e.id as eventId, e.code, e.name, e.venue, e.category, e.dateTime, e.price, e.seatsAvailable
            FROM bookings b
            JOIN events e ON e.id = b.eventId
            WHERE b.id = ?`,
          )
          .get(bookingId) as JoinedBookingRow | undefined;

        if (!row) {
          throw new HttpError(404, "Booking not found.");
        }
        if (row.userId !== userId) {
          throw new HttpError(403, "You can only cancel your own bookings.");
        }
        if (row.status === "cancelled") {
          throw new HttpError(400, "This booking has already been cancelled.");
        }
        if (new Date(row.dateTime).getTime() <= Date.now()) {
          throw new HttpError(400, "Bookings cannot be cancelled after the event has started.");
        }

        const nextSeats = row.seatsAvailable + row.tickets;
        db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(row.bookingId);
        db.prepare("UPDATE events SET seatsAvailable = ? WHERE id = ?").run(nextSeats, row.eventId);

        return toBooking({
          ...row,
          status: "cancelled",
          seatsAvailable: nextSeats,
        });
      });

      res.json(updated);
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.status).json({ message: error.message });
        return;
      }
      throw error;
    }
  });

  return router;
}
