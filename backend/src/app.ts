import type { DatabaseSync } from "node:sqlite";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { createAuthRouter } from "./routes/auth.js";
import { createBookingsRouter } from "./routes/bookings.js";
import { createEventsRouter } from "./routes/events.js";

export function createApp(db: DatabaseSync) {
  const app = express();
  const origin = process.env.CORS_ORIGIN ?? "http://localhost:8080";

  app.use(cors({ origin: origin === "*" ? true : origin.split(",").map((s) => s.trim()) }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", createAuthRouter(db));
  app.use("/api/events", createEventsRouter(db));
  app.use("/api/bookings", createBookingsRouter(db));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error." });
  });

  return app;
}
