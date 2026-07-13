import type { Request, Response, NextFunction } from "express";
import { verifyToken, type AuthTokenPayload } from "../lib/jwt";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthTokenPayload;
    }
  }
}

/** Rejects the request with 401 if there's no valid Bearer token. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or malformed Authorization header." });
  }
  try {
    req.auth = verifyToken(header.slice("Bearer ".length));
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

/** Attaches the user if a valid token is present, but doesn't reject if absent. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      req.auth = verifyToken(header.slice("Bearer ".length));
    } catch {
      // ignore invalid token, treat as anonymous
    }
  }
  next();
}

/** Use after requireAuth to additionally restrict a route to coach accounts. */
export function requireCoach(req: Request, res: Response, next: NextFunction) {
  if (req.auth?.role !== "coach") {
    return res.status(403).json({ error: "This action is only available to coach accounts." });
  }
  next();
}
