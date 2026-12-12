import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { openDatabase, seedDatabase } from "../src/db/database.js";

let tempDir: string;
let db: DatabaseSync;
let app: ReturnType<typeof createApp>;

async function loginAs(email: string, password: string): Promise<string> {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token as string;
}

async function registerUser(name: string, email: string, password = "password123") {
  const res = await request(app).post("/api/auth/register").send({ name, email, password });
  return res;
}

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "passage-api-test-"));
  db = openDatabase(path.join(tempDir, "test.sqlite"));
  seedDatabase(db);
  app = createApp(db);
});

afterEach(() => {
  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("Auth endpoints", () => {
  it("registers a new user, rejects duplicate emails, and logs in", async () => {
    const reg = await registerUser("Jordan Lee", "jordan@example.com");
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTypeOf("string");
    expect(reg.body.user).toMatchObject({
      name: "Jordan Lee",
      email: "jordan@example.com",
      role: "user",
    });

    const dup = await registerUser("Jordan Lee", "jordan@example.com");
    expect(dup.status).toBe(409);

    const badLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "jordan@example.com", password: "wrong-password" });
    expect(badLogin.status).toBe(401);

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "jordan@example.com", password: "password123" });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe("jordan@example.com");
  });

  it("blocks unauthenticated requests to protected routes", async () => {
    const res = await request(app).get("/api/events");
    expect(res.status).toBe(401);
  });
});

describe("Events & Admin endpoints", () => {
  it("enforces admin role and unique event codes", async () => {
    const userRes = await registerUser("Regular User", "user@example.com");
    const userToken = userRes.body.token as string;
    const adminToken = await loginAs("admin@passage.app", "admin1234");

    const futureIso = new Date(Date.now() + 86_400_000).toISOString();
    const payload = {
      code: "JAZZ-26",
      name: "Jazz Night",
      venue: "Blue Note",
      category: "concert",
      dateTime: futureIso,
      price: 45,
      seatsAvailable: 10,
    };

    const forbidden = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(payload);
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);
    expect(created.status).toBe(201);

    const duplicate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);
    expect(duplicate.status).toBe(409);

    const addSeats = await request(app)
      .post(`/api/events/${created.body.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 5 });
    expect(addSeats.status).toBe(200);
    expect(addSeats.body.seatsAvailable).toBe(15);

    const updated = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...payload, name: "Late Jazz Night" });
    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe("Late Jazz Night");
  });

  it("filters events via /api/events/search", async () => {
    const userRes = await registerUser("Searcher", "search@example.com");
    const token = userRes.body.token as string;

    const res = await request(app)
      .get("/api/events/search")
      .query({ category: "concert", maxPrice: "3000" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((e: { category: string; price: number }) => e.category === "concert" && e.price <= 3000)).toBe(true);
  });
});

describe("Bookings & Cancellation business rules", () => {
  it("validates ticket counts, prevents past-event bookings, and handles cancellation rules", async () => {
    const user1 = await registerUser("User One", "u1@example.com");
    const user2 = await registerUser("User Two", "u2@example.com");
    const token1 = user1.body.token as string;
    const token2 = user2.body.token as string;
    const adminToken = await loginAs("admin@passage.app", "admin1234");

    const futureIso = new Date(Date.now() + 86_400_000 * 3).toISOString();
    const pastIso = new Date(Date.now() - 86_400_000).toISOString();

    const futureEvent = (
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          code: "BOOK-01",
          name: "Bookable Show",
          venue: "Main Hall",
          category: "theatre",
          dateTime: futureIso,
          price: 50,
          seatsAvailable: 4,
        })
    ).body;

    const pastEvent = (
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          code: "PAST-01",
          name: "Old Show",
          venue: "Main Hall",
          category: "theatre",
          dateTime: pastIso,
          price: 50,
          seatsAvailable: 10,
        })
    ).body;

    // Past event cannot be booked
    const pastBook = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set("Authorization", `Bearer ${token1}`)
      .send({ tickets: 1 });
    expect(pastBook.status).toBe(400);

    // Fractional or over-capacity tickets rejected
    const badFraction = await request(app)
      .post(`/api/events/${futureEvent.id}/book`)
      .set("Authorization", `Bearer ${token1}`)
      .send({ tickets: 1.5 });
    expect(badFraction.status).toBe(400);

    const tooMany = await request(app)
      .post(`/api/events/${futureEvent.id}/book`)
      .set("Authorization", `Bearer ${token1}`)
      .send({ tickets: 5 });
    expect(tooMany.status).toBe(400);

    // Valid booking decrements seats and computes totalPrice
    const booked = await request(app)
      .post(`/api/events/${futureEvent.id}/book`)
      .set("Authorization", `Bearer ${token1}`)
      .send({ tickets: 3 });
    expect(booked.status).toBe(201);
    expect(booked.body.totalPrice).toBe(150);
    expect(booked.body.event.seatsAvailable).toBe(1);
    expect(booked.body.status).toBe("confirmed");

    // Another user cannot cancel user1's booking
    const forbiddenCancel = await request(app)
      .post(`/api/bookings/${booked.body.id}/cancel`)
      .set("Authorization", `Bearer ${token2}`);
    expect(forbiddenCancel.status).toBe(403);

    // User1 cancels booking and seats are returned
    const cancelled = await request(app)
      .post(`/api/bookings/${booked.body.id}/cancel`)
      .set("Authorization", `Bearer ${token1}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe("cancelled");
    expect(cancelled.body.event.seatsAvailable).toBe(4);

    // Cannot cancel twice
    const doubleCancel = await request(app)
      .post(`/api/bookings/${booked.body.id}/cancel`)
      .set("Authorization", `Bearer ${token1}`);
    expect(doubleCancel.status).toBe(400);

    // /api/bookings/me lists user1's booking
    const myBookings = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${token1}`);
    expect(myBookings.status).toBe(200);
    expect(myBookings.body).toHaveLength(1);
    expect(myBookings.body[0].status).toBe("cancelled");
  });
});
