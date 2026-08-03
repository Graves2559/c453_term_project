import * as db from "../db/tasks";
import * as projectDb from "../db/projects";
import * as userDb from "../db/users";

const ALLOWED_STATUSES = ["todo", "in_progress", "done", "archived"];

function assertActor(actor: { id: number; role: string } | undefined) {
  if (!actor) throw { status: 401, message: "Authentication required" };
  return actor;
}

function canManageTask(actor: { id: number; role: string }, task: { projectOwnerId: number }) {
  return actor.role === "admin" || task.projectOwnerId === actor.id;
}

export async function listTasks(actor: { id: number; role: string } | undefined) {
  const currentUser = assertActor(actor);
  if (currentUser.role === "admin") {
    return db.listAllTasks();
  }

  return db.listTasksByUser(currentUser.id);
}

export async function getTask(id: number, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };
  const task = await db.getTaskById(id);
  if (!task) throw { status: 404, message: "Task not found" };

  const currentUser = assertActor(actor);
  if (!canManageTask(currentUser, task)) {
    throw { status: 403, message: "You do not have permission to access this task" };
  }

  return task;
}

export async function createTask(data: { title?: string; description?: string; status?: string; projectId?: number; assignedTo?: number }, actor: { id: number; role: string } | undefined) {
  const currentUser = assertActor(actor);
  if (!data.title || data.title.trim() === "") throw { status: 400, message: "Title is required" };
  if (data.projectId === undefined) throw { status: 400, message: "Project ID is required" };

  const statusToUse = data.status || "todo";
  if (!ALLOWED_STATUSES.includes(statusToUse)) throw { status: 400, message: "Invalid status value" };

  if (!Number.isInteger(data.projectId) || data.projectId < 1) throw { status: 400, message: "Invalid project ID" };
  const project = await projectDb.getProjectById(data.projectId);
  if (!project) throw { status: 404, message: "Project not found" };
  if (currentUser.role !== "admin" && project.ownerId !== currentUser.id) {
    throw { status: 403, message: "You do not have permission to modify this project" };
  }

  if (data.assignedTo !== undefined) {
    if (!Number.isInteger(data.assignedTo) || data.assignedTo < 1) throw { status: 400, message: "Invalid assignee ID" };
    const assignee = await userDb.getUserById(data.assignedTo);
    if (!assignee) throw { status: 404, message: "Assigned user not found" };
  }

  return db.createTask(data.title.trim(), data.description ?? null, statusToUse, data.projectId, data.assignedTo ?? null);
}

export async function updateTask(id: number, data: Record<string, any>, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };
  const currentUser = assertActor(actor);
  const task = await db.getTaskById(id);
  if (!task) throw { status: 404, message: "Task not found" };
  if (!canManageTask(currentUser, task)) throw { status: 403, message: "You do not have permission to modify this task" };

  const fields: Record<string, any> = {};
  if (data.title !== undefined) {
    if (typeof data.title !== "string" || data.title.trim() === "") throw { status: 400, message: "Invalid title" };
    fields.title = data.title.trim();
  }

  if (data.description !== undefined) fields.description = data.description;

  if (data.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) throw { status: 400, message: "Invalid status value" };
    fields.status = data.status;
  }

  if (data.projectId !== undefined) {
    if (!Number.isInteger(data.projectId) || data.projectId < 1) throw { status: 400, message: "Invalid project ID" };
    const project = await projectDb.getProjectById(data.projectId);
    if (!project) throw { status: 404, message: "Project not found" };
    if (currentUser.role !== "admin" && project.ownerId !== currentUser.id) {
      throw { status: 403, message: "You do not have permission to modify this project" };
    }
    fields.projectId = data.projectId;
  }

  if (data.assignedTo !== undefined) {
    if (!Number.isInteger(data.assignedTo) || data.assignedTo < 1) throw { status: 400, message: "Invalid assignee ID" };
    const assignee = await userDb.getUserById(data.assignedTo);
    if (!assignee) throw { status: 404, message: "Assigned user not found" };
    fields.assignedTo = data.assignedTo;
  }

  if (Object.keys(fields).length === 0) throw { status: 400, message: "No fields to update" };

  const updated = await db.updateTask(id, fields);
  if (!updated) throw { status: 404, message: "Task not found" };
  return updated;
}

export async function deleteTask(id: number, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid task ID" };
  const currentUser = assertActor(actor);
  const task = await db.getTaskById(id);
  if (!task) throw { status: 404, message: "Task not found" };
  if (!canManageTask(currentUser, task)) throw { status: 403, message: "You do not have permission to delete this task" };

  const deleted = await db.deleteTask(id);
  if (!deleted) throw { status: 404, message: "Task not found" };
  return deleted;
}
