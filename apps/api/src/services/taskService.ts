import * as db from "../db/tasks";

const ALLOWED_STATUSES = ["todo", "in_progress", "done", "archived"];

export async function listTasks(userId?: number) {
  return db.listTasks(userId);
}

export async function getTask(id: number) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };
  const t = await db.getTaskById(id);
  if (!t) throw { status: 404, message: "Task not found" };
  return t;
}

export async function createTask(data: { title?: string; description?: string; status?: string; projectId?: number; assignedTo?: number }) {
  if (!data.title) throw { status: 400, message: "Title is required" };
  const statusToUse = data.status || "todo";
  if (!ALLOWED_STATUSES.includes(statusToUse)) throw { status: 400, message: "Invalid status value" };

  const projectId = data.projectId !== undefined ? data.projectId : null;
  const assignedTo = data.assignedTo !== undefined ? data.assignedTo : null;

  if (projectId !== null && (!Number.isInteger(projectId) || projectId < 1)) throw { status: 400, message: "Invalid project ID" };
  if (assignedTo !== null && (!Number.isInteger(assignedTo) || assignedTo < 1)) throw { status: 400, message: "Invalid assignee ID" };

  return db.createTask(data.title, data.description ?? null, statusToUse, projectId, assignedTo);
}

export async function updateTask(id: number, data: Record<string, any>) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };

  const fields: Record<string, any> = {};
  if (data.title !== undefined) {
    if (typeof data.title !== "string" || data.title.trim() === "") throw { status: 400, message: "Invalid title" };
    fields.title = data.title;
  }

  if (data.description !== undefined) fields.description = data.description;

  if (data.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) throw { status: 400, message: "Invalid status value" };
    fields.status = data.status;
  }

  if (data.projectId !== undefined) {
    if (!Number.isInteger(data.projectId) || data.projectId < 1) throw { status: 400, message: "Invalid project ID" };
    fields.projectId = data.projectId;
  }

  if (data.assignedTo !== undefined) {
    if (!Number.isInteger(data.assignedTo) || data.assignedTo < 1) throw { status: 400, message: "Invalid assignee ID" };
    fields.assignedTo = data.assignedTo;
  }

  if (Object.keys(fields).length === 0) throw { status: 400, message: "No fields to update" };

  const updated = await db.updateTask(id, fields);
  if (!updated) throw { status: 404, message: "Task not found" };
  return updated;
}

export async function deleteTask(id: number) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };
  const deleted = await db.deleteTask(id);
  if (!deleted) throw { status: 404, message: "Task not found" };
  return deleted;
}
