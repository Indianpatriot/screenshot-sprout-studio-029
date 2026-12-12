import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";

/**
 * Opens a persistent SQLite database file and ensures all required tables exist.
 */
export function openDatabase(dbPath: string): DatabaseSync {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'admin')),
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('concert', 'conference', 'sports', 'theatre')),
      dateTime TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      seatsAvailable INTEGER NOT NULL CHECK (seatsAvailable >= 0)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      eventId TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      tickets INTEGER NOT NULL CHECK (tickets >= 1),
      totalPrice REAL NOT NULL CHECK (totalPrice >= 0),
      bookedAt TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled'))
    );
  `);

  return db;
}

/**
 * Runs a synchronous callback inside an IMMEDIATE SQLite transaction.
 */
export function runInTransaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE;");
  try {
    const result = fn();
    db.exec("COMMIT;");
    return result;
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}

/**
 * Seeds a default admin account and initial upcoming events when the database is empty.
 */
export function seedDatabase(db: DatabaseSync): void {
  const userCount = (db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number })
    .count;

  if (userCount === 0) {
    const adminHash = bcrypt.hashSync("admin1234", 10);
    db.prepare(
      "INSERT INTO users (id, name, email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(
      crypto.randomUUID(),
      "Aarav Sharma",
      "admin@passage.app",
      adminHash,
      "admin",
      new Date().toISOString(),
    );
  }

  const eventCount = (db.prepare("SELECT COUNT(*) as count FROM events").get() as { count: number })
    .count;

  if (eventCount === 0) {
    const now = Date.now();
    const days = (n: number) => new Date(now + n * 24 * 60 * 60 * 1000).toISOString();
    const insertEvent = db.prepare(
      "INSERT INTO events (id, code, name, venue, category, dateTime, price, seatsAvailable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    );

    const sampleEvents = [
      ["EVT-001", "Arijit Singh Live in Concert", "DY Patil Stadium, Mumbai", "concert", days(7), 2499, 120],
      ["EVT-002", "Bengaluru Tech & AI Summit", "BIEC, Bengaluru", "conference", days(14), 1999, 80],
      ["EVT-003", "Mumbai vs Chennai Derby", "Wankhede Stadium, Mumbai", "sports", days(21), 1499, 200],
      ["EVT-004", "Mughal-e-Azam: The Musical", "NCPA Jamshed Bhabha Theatre, Mumbai", "theatre", days(10), 1799, 45],
    ] as const;

    for (const [code, name, venue, category, dateTime, price, seats] of sampleEvents) {
      insertEvent.run(crypto.randomUUID(), code, name, venue, category, dateTime, price, seats);
    }
  }
}
