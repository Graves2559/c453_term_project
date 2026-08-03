import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function authMiddleware(req: any, res: any, next: any) {
  const header = req.headers.authorization as string | undefined;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as any;
    req.user = { id: payload.userId, email: payload.email, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ error: "Authentication required" });
  }
}
