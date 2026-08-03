import { pool } from "./pool";

export async function listProjectsByOwner(ownerId: number) {
  const q = `SELECT id, name, description, owner_id AS "ownerId", created_at AS "createdAt" FROM projects WHERE owner_id = $1 ORDER BY id`;
  const res = await pool.query(q, [ownerId]);
  return res.rows;
}

export async function listAllProjects() {
  const q = `SELECT id, name, description, owner_id AS "ownerId", created_at AS "createdAt" FROM projects ORDER BY id`;
  const res = await pool.query(q);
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

export async function updateProject(id: number, fields: { name?: string; description?: string | null }) {
  const updates: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (fields.name !== undefined) {
    updates.push(`name = $${idx++}`);
    values.push(fields.name);
  }

  if (fields.description !== undefined) {
    updates.push(`description = $${idx++}`);
    values.push(fields.description);
  }

  if (updates.length === 0) return null;

  const query = `UPDATE projects SET ${updates.join(", ")} WHERE id = $${idx} RETURNING id, name, description, owner_id AS "ownerId", created_at AS "createdAt"`;
  values.push(id);
  const res = await pool.query(query, values);
  return res.rows[0] ?? null;
}

export async function deleteProject(id: number) {
  const q = `DELETE FROM projects WHERE id = $1 RETURNING id, name, description, owner_id AS "ownerId", created_at AS "createdAt"`;
  const res = await pool.query(q, [id]);
  return res.rows[0] ?? null;
}
