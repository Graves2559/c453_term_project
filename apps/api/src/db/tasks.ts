import { pool } from "./pool";

export async function listTasksByUser(userId: number) {
	const q = `
	  SELECT t.id, t.title, t.description, t.status, t.project_id AS "projectId", t.assigned_to AS "assignedTo", p.owner_id AS "projectOwnerId", t.created_at AS "createdAt", t.updated_at AS "updatedAt"
	  FROM tasks t
	  LEFT JOIN projects p ON t.project_id = p.id
	  WHERE t.assigned_to = $1 OR p.owner_id = $1
	  ORDER BY t.id
	`;
	const res = await pool.query(q, [userId]);
	return res.rows;
}

export async function listAllTasks() {
	const q = `SELECT t.id, t.title, t.description, t.status, t.project_id AS "projectId", t.assigned_to AS "assignedTo", p.owner_id AS "projectOwnerId", t.created_at AS "createdAt", t.updated_at AS "updatedAt" FROM tasks t LEFT JOIN projects p ON t.project_id = p.id ORDER BY t.id`;
	const res = await pool.query(q);
	return res.rows;
}

export async function getTaskById(id: number) {
	const q = `SELECT t.id, t.title, t.description, t.status, t.project_id AS "projectId", t.assigned_to AS "assignedTo", p.owner_id AS "projectOwnerId", t.created_at AS "createdAt", t.updated_at AS "updatedAt" FROM tasks t JOIN projects p ON t.project_id = p.id WHERE t.id = $1`;
	const res = await pool.query(q, [id]);
	return res.rows[0] ?? null;
}

export async function createTask(title: string, description: string | null, status: string, projectId: number | null, assignedTo: number | null) {
	const q = `INSERT INTO tasks (title, description, status, project_id, assigned_to) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, description, status, project_id AS "projectId", assigned_to AS "assignedTo", created_at AS "createdAt", updated_at AS "updatedAt"`;
	const res = await pool.query(q, [title, description, status, projectId, assignedTo]);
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

	if (fields.projectId !== undefined) {
		updates.push(`project_id = $${idx++}`);
		values.push(fields.projectId);
	}

	if (fields.assignedTo !== undefined) {
		updates.push(`assigned_to = $${idx++}`);
		values.push(fields.assignedTo);
	}

	if (updates.length === 0) return null;

	updates.push(`updated_at = NOW()`);

	const query = `UPDATE tasks SET ${updates.join(", ")} WHERE id = $${idx} RETURNING id, title, description, status, project_id AS "projectId", assigned_to AS "assignedTo", created_at AS "createdAt", updated_at AS "updatedAt"`;
	values.push(id);

	const res = await pool.query(query, values);
	return res.rows[0] ?? null;
}

export async function deleteTask(id: number) {
	const q = `DELETE FROM tasks WHERE id = $1 RETURNING id`;
	const res = await pool.query(q, [id]);
	return res.rows[0] ?? null;
}
