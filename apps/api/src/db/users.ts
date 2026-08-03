import { pool } from "./pool";

export async function getUserByEmail(email: string) {
  const q = `SELECT id, name, email, password_hash AS "passwordHash", role, created_at AS "createdAt" FROM users WHERE email = $1`;
  const res = await pool.query(q, [email]);
  return res.rows[0] ?? null;
}

export async function getUserById(id: number) {
  const q = `SELECT id, name, email, role, created_at AS "createdAt" FROM users WHERE id = $1`;
  const res = await pool.query(q, [id]);
  return res.rows[0] ?? null;
}

export async function listUsers() {
	const q = `SELECT id, name, email, role, created_at AS "createdAt" FROM users ORDER BY id`;
	const res = await pool.query(q);
	return res.rows;
}

export async function createUser(name: string, email: string, passwordHash: string, role = "user") {
  const q = `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at AS "createdAt"`;
  const res = await pool.query(q, [name, email, passwordHash, role]);
  return res.rows[0];
}
