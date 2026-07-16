import { pool } from "./pool";

export async function listTasks() {
  const q = `SELECT id, title, description, status, created_at AS "createdAt", updated_at AS "updatedAt" FROM tasks ORDER BY id`;
  const res = await pool.query(q);
  return res.rows;
}

export async function getTaskById(id: number) {
  const q = `SELECT id, title, description, status, created_at AS "createdAt", updated_at AS "updatedAt" FROM tasks WHERE id = $1`;
  const res = await pool.query(q, [id]);
  return res.rows[0] ?? null;
}

export async function createTask(title: string, description: string | null, status: string) {
  const q = `INSERT INTO tasks (title, description, status) VALUES ($1, $2, $3) RETURNING id, title, description, status, created_at AS "createdAt", updated_at AS "updatedAt"`;
  const res = await pool.query(q, [title, description, status]);
  return res.rows[0];
}

export async function updateTask(id: number, fields: Record<string, any>) {
  const updates: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (fields.title !== undefined) {
    updates.push(`title = $${idx++}`);
    values.push(fields.title);
  }

  if (fields.description !== undefined) {
    updates.push(`description = $${idx++}`);
    values.push(fields.description);
  }

  if (fields.status !== undefined) {
    updates.push(`status = $${idx++}`);
    values.push(fields.status);
  }

  if (updates.length === 0) return null;

  updates.push(`updated_at = NOW()`);

  const query = `UPDATE tasks SET ${updates.join(", ")} WHERE id = $${idx} RETURNING id, title, description, status, created_at AS "createdAt", updated_at AS "updatedAt"`;
  values.push(id);

  const res = await pool.query(query, values);
  return res.rows[0] ?? null;
}

export async function deleteTask(id: number) {
  const q = `DELETE FROM tasks WHERE id = $1 RETURNING id`;
  const res = await pool.query(q, [id]);
  return res.rows[0] ?? null;
}
