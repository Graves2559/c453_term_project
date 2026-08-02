import { pool } from "./pool";

export async function listProjectsByOwner(ownerId: number) {
  const q = `SELECT id, name, description, owner_id AS "ownerId", created_at AS "createdAt" FROM projects WHERE owner_id = $1 ORDER BY id`;
  const res = await pool.query(q, [ownerId]);
  return res.rows;
}

export async function getProjectById(id: number) {
  const q = `SELECT id, name, description, owner_id AS "ownerId", created_at AS "createdAt" FROM projects WHERE id = $1`;
  const res = await pool.query(q, [id]);
  return res.rows[0] ?? null;
}

export async function createProject(name: string, description: string | null, ownerId: number) {
  const q = `INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING id, name, description, owner_id AS "ownerId", created_at AS "createdAt"`;
  const res = await pool.query(q, [name, description, ownerId]);
  return res.rows[0];
}
