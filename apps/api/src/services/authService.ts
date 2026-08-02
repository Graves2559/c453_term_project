import * as db from "../db/users";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export async function register(data: { name?: string; email?: string; password?: string }) {
  if (!data.name || !data.email || !data.password) throw { status: 400, message: "name, email and password are required" };

  const exists = await db.getUserByEmail(data.email);
  if (exists) throw { status: 400, message: "User with that email already exists" };

  const hash = await bcrypt.hash(data.password, 10);
  const user = await db.createUser(data.name, data.email, hash);
  return user;
}

export async function login(data: { email?: string; password?: string }) {
  if (!data.email || !data.password) throw { status: 400, message: "email and password are required" };

  const user = await db.getUserByEmail(data.email);
  if (!user) throw { status: 401, message: "Invalid credentials" };

  const ok = await bcrypt.compare(data.password, (user as any).passwordHash);
  if (!ok) throw { status: 401, message: "Invalid credentials" };

  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}
