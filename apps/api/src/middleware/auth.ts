import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function authMiddleware(req: any, res: any, next: any) {
  const h = req.headers.authorization as string | undefined;
  if (!h || !h.startsWith("Bearer ")) return res.status(401).json({ error: "Authentication required" });
  const token = h.slice(7);
  try {
    const payload = jwt.verify(token, env.jwtSecret) as any;
    req.user = { id: payload.userId, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Authentication required" });
  }
}
