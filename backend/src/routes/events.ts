import crypto from "node:crypto";
import type { DatabaseSync, SQLInputValue } from "node:sqlite";
import { Router } from "express";
import { z } from "zod";
import { runInTransaction } from "../db/database.js";
import { requireAdmin, requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import type { Booking, EventItem } from "../types.js";

const eventSchema = z.object({
  code: z.string().trim().min(1, "Event code is required."),
  name: z.string().trim().min(1, "Event name is required."),
  venue: z.string().trim().min(1, "Venue is required."),
  category: z.enum(["concert", "conference", "sports", "theatre"]),
  dateTime: z.string().refine((val) => !Number.isNaN(Date.parse(val)), "Valid dateTime is required."),
  price: z.number().min(0, "Price must be 0 or greater."),
  seatsAvailable: z.number().int("Seats must be a whole number.").min(0, "Seats must be 0 or greater."),
});

const bookSchema = z.object({
  tickets: z
    .number({ invalid_type_error: "Tickets must be a whole number of at least 1." })
    .int("Tickets must be a whole number of at least 1.")
    .min(1, "Tickets must be a whole number of at least 1."),
});

const addSeatsSchema = z.object({
  seats: z
    .number({ invalid_type_error: "Seats must be a whole number of at least 1." })
    .int("Seats must be a whole number of at least 1.")
    .min(1, "Seats must be a whole number of at least 1."),
});

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function createEventsRouter(db: DatabaseSync): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", (_req, res) => {
    const events = db
      .prepare("SELECT * FROM events ORDER BY dateTime ASC")
      .all() as unknown as EventItem[];
    res.json(events);
  });

  router.get("/search", (req, res) => {
    const conditions: string[] = [];
    const params: SQLInputValue[] = [];

    const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
    const venue = typeof req.query.venue === "string" ? req.query.venue.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const startDate = typeof req.query.startDate === "string" ? req.query.startDate.trim() : "";
    const endDate = typeof req.query.endDate === "string" ? req.query.endDate.trim() : "";
    const minPrice = typeof req.query.minPrice === "string" ? req.query.minPrice.trim() : "";
    const maxPrice = typeof req.query.maxPrice === "string" ? req.query.maxPrice.trim() : "";

    if (name) {
      conditions.push("LOWER(name) LIKE ?");
      params.push(`%${name.toLowerCase()}%`);
    }
    if (venue) {
      conditions.push("LOWER(venue) LIKE ?");
      params.push(`%${venue.toLowerCase()}%`);
    }
    if (category) {
      conditions.push("category = ?");
      params.push(category);
    }
    if (startDate && !Number.isNaN(Date.parse(startDate))) {
      conditions.push("dateTime >= ?");
      params.push(new Date(startDate).toISOString());
    }
    if (endDate && !Number.isNaN(Date.parse(endDate))) {
      const endIso =
        endDate.length === 10
          ? new Date(`${endDate}T23:59:59.999Z`).toISOString()
          : new Date(endDate).toISOString();
      conditions.push("dateTime <= ?");
      params.push(endIso);
    }
    if (minPrice !== "" && !Number.isNaN(Number(minPrice))) {
      conditions.push("price >= ?");
      params.push(Number(minPrice));
    }
    if (maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
      conditions.push("price <= ?");
      params.push(Number(maxPrice));
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const events = db
      .prepare(`SELECT * FROM events ${where} ORDER BY dateTime ASC`)
      .all(...params) as unknown as EventItem[];

    res.json(events);
  });

  router.post("/", requireAdmin, (req, res) => {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid event data." });
      return;
    }

    const data = parsed.data;
    const duplicate = db.prepare("SELECT id FROM events WHERE code = ?").get(data.code) as
      | { id: string }
      | undefined;

    if (duplicate) {
      res.status(409).json({ message: `Event code "${data.code}" already exists.` });
      return;
    }

    const created: EventItem = {
      id: crypto.randomUUID(),
      code: data.code,
      name: data.name,
      venue: data.venue,
      category: data.category,
      dateTime: new Date(data.dateTime).toISOString(),
      price: data.price,
      seatsAvailable: data.seatsAvailable,
    };

    db.prepare(
      "INSERT INTO events (id, code, name, venue, category, dateTime, price, seatsAvailable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      created.id,
      created.code,
      created.name,
      created.venue,
      created.category,
      created.dateTime,
      created.price,
      created.seatsAvailable,
    );

    res.status(201).json(created);
  });

  router.put("/:id", requireAdmin, (req, res) => {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid event data." });
      return;
    }

    const { id } = req.params;
    const existing = db.prepare("SELECT id FROM events WHERE id = ?").get(id as string) as
      | { id: string }
      | undefined;

    if (!existing) {
      res.status(404).json({ message: "Event not found." });
      return;
    }

    const data = parsed.data;
    const duplicate = db
      .prepare("SELECT id FROM events WHERE code = ? AND id != ?")
      .get(data.code, id as string) as { id: string } | undefined;

    if (duplicate) {
      res.status(409).json({ message: `Event code "${data.code}" already exists.` });
      return;
    }

    const updated: EventItem = {
      id: id as string,
      code: data.code,
      name: data.name,
      venue: data.venue,
      category: data.category,
      dateTime: new Date(data.dateTime).toISOString(),
      price: data.price,
      seatsAvailable: data.seatsAvailable,
    };

    db.prepare(
      "UPDATE events SET code = ?, name = ?, venue = ?, category = ?, dateTime = ?, price = ?, seatsAvailable = ? WHERE id = ?",
    ).run(
      updated.code,
      updated.name,
      updated.venue,
      updated.category,
      updated.dateTime,
      updated.price,
      updated.seatsAvailable,
      updated.id,
    );

    res.json(updated);
  });

  router.delete("/:id", requireAdmin, (req, res) => {
    const result = db.prepare("DELETE FROM events WHERE id = ?").run(req.params.id as string);
    if (result.changes === 0) {
      res.status(404).json({ message: "Event not found." });
      return;
    }
    res.status(204).send();
  });

  router.post("/:id/book", (req: AuthenticatedRequest, res) => {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid ticket count." });
      return;
    }

    const { tickets } = parsed.data;
    const eventId = req.params.id as string;
    const userId = req.user!.id;

    try {
      const booking = runInTransaction(db, (): Booking => {
        const event = db.prepare("SELECT * FROM events WHERE id = ?").get(eventId) as
          | EventItem
          | undefined;

        if (!event) {
          throw new HttpError(404, "Event not found.");
        }
        if (new Date(event.dateTime).getTime() <= Date.now()) {
          throw new HttpError(400, "Past events cannot be booked.");
        }
        if (tickets > event.seatsAvailable) {
          throw new HttpError(
            400,
            `Only ${event.seatsAvailable} seat${event.seatsAvailable === 1 ? "" : "s"} available.`,
          );
        }

        const nextSeats = event.seatsAvailable - tickets;
        db.prepare("UPDATE events SET seatsAvailable = ? WHERE id = ?").run(nextSeats, event.id);

        const bookingId = crypto.randomUUID();
        const totalPrice = Number((event.price * tickets).toFixed(2));
        const bookedAt = new Date().toISOString();

        db.prepare(
          "INSERT INTO bookings (id, userId, eventId, tickets, totalPrice, bookedAt, status) VALUES (?, ?, ?, ?, ?, ?, 'confirmed')",
        ).run(bookingId, userId, event.id, tickets, totalPrice, bookedAt);

        return {
          id: bookingId,
          event: { ...event, seatsAvailable: nextSeats },
          tickets,
          totalPrice,
          bookedAt,
          status: "confirmed",
        };
      });

      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof HttpError) {
        res.status(error.status).json({ message: error.message });
        return;
      }
      throw error;
    }
  });

  router.post("/:id/add-seats", requireAdmin, (req, res) => {
    const parsed = addSeatsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid seat count." });
      return;
    }

    const eventId = req.params.id as string;
    const existing = db.prepare("SELECT * FROM events WHERE id = ?").get(eventId) as
      | EventItem
      | undefined;

    if (!existing) {
      res.status(404).json({ message: "Event not found." });
      return;
    }

    const nextSeats = existing.seatsAvailable + parsed.data.seats;
    db.prepare("UPDATE events SET seatsAvailable = ? WHERE id = ?").run(nextSeats, eventId);

    res.json({ ...existing, seatsAvailable: nextSeats });
  });

  return router;
}
