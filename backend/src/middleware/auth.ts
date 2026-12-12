import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { PublicUser } from "../types.js";

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET ?? "passage-dev-secret-change-in-production";
}

export function signToken(user: PublicUser): string {
  return jwt.sign(user, getJwtSecret(), { expiresIn: "7d" });
}

/** Verifies the Bearer JWT and attaches the decoded user to the request. */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    const payload = jwt.verify(token, getJwtSecret()) as PublicUser;
    req.user = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}

/** Restricts access to admin users only. */
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ message: "Admin privileges required." });
    return;
  }
  next();
}
