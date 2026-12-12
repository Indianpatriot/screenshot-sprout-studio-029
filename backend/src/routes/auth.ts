import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { signToken } from "../middleware/auth.js";
import type { PublicUser, UserRole } from "../types.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

interface UserRow {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export function createAuthRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post("/register", (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid input." });
      return;
    }

    const { name, email, password } = parsed.data;
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as
      | { id: string }
      | undefined;

    if (existing) {
      res.status(409).json({ message: "An account with this email already exists." });
      return;
    }

    const user: PublicUser = {
      id: crypto.randomUUID(),
      name,
      email,
      role: "user",
    };
    const passwordHash = bcrypt.hashSync(password, 10);

    db.prepare(
      "INSERT INTO users (id, name, email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(user.id, user.name, user.email, passwordHash, user.role, new Date().toISOString());

    const token = signToken(user);
    res.status(201).json({ token, user });
  });

  router.post("/login", (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid input." });
      return;
    }

    const { email, password } = parsed.data;
    const row = db
      .prepare("SELECT id, name, email, passwordHash, role FROM users WHERE email = ?")
      .get(email) as UserRow | undefined;

    if (!row || !bcrypt.compareSync(password, row.passwordHash)) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const user: PublicUser = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
    };
    const token = signToken(user);
    res.json({ token, user });
  });

  return router;
}
