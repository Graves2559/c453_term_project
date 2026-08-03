import * as db from "../db/users";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export async function register(data: { name?: string; email?: string; password?: string }) {
  if (!data.email || !data.password) throw { status: 400, message: "email and password are required" };

  const email = data.email.trim();
  const exists = await db.getUserByEmail(email);
  if (exists) throw { status: 409, message: "User with that email already exists" };

  const hash = await bcrypt.hash(data.password, 10);
  const name = data.name?.trim() || email.split("@")[0] || email;
  const user = await db.createUser(name, email, hash);
  return user;
}

export async function login(data: { email?: string; password?: string }) {
  if (!data.email || !data.password) throw { status: 400, message: "email and password are required" };

  const user = await db.getUserByEmail(data.email.trim());
  if (!user) throw { status: 401, message: "Invalid credentials" };

  const ok = await bcrypt.compare(data.password, (user as any).passwordHash);
  if (!ok) throw { status: 401, message: "Invalid credentials" };

  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}
