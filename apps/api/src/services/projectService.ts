import * as db from "../db/projects";

function assertActor(actor: { id: number; role: string } | undefined) {
  if (!actor) throw { status: 401, message: "Authentication required" };
  return actor;
}

function canManageProject(actor: { id: number; role: string }, project: { ownerId: number }) {
  return actor.role === "admin" || project.ownerId === actor.id;
}

export async function listProjects(actor: { id: number; role: string } | undefined) {
  const currentUser = assertActor(actor);
  if (currentUser.role === "admin") {
    return db.listAllProjects();
  }

  return db.listProjectsByOwner(currentUser.id);
}

export async function getProject(id: number, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid project ID" };
  const project = await db.getProjectById(id);
  if (!project) throw { status: 404, message: "Project not found" };

  const currentUser = assertActor(actor);
  if (!canManageProject(currentUser, project)) {
    throw { status: 403, message: "You do not have permission to access this project" };
  }

  return project;
}

export async function createProject(data: { name?: string; description?: string }, actor: { id: number; role: string } | undefined) {
  const currentUser = assertActor(actor);
  if (!data.name || data.name.trim() === "") throw { status: 400, message: "Name is required" };
  return db.createProject(data.name.trim(), data.description ?? null, currentUser.id);
}

export async function updateProject(id: number, data: { name?: string; description?: string | null }, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid project ID" };
  const currentUser = assertActor(actor);
  const project = await db.getProjectById(id);
  if (!project) throw { status: 404, message: "Project not found" };
  if (!canManageProject(currentUser, project)) throw { status: 403, message: "You do not have permission to modify this project" };

  const fields: { name?: string; description?: string | null } = {};
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || data.name.trim() === "") throw { status: 400, message: "Name is required" };
    fields.name = data.name.trim();
  }

  if (data.description !== undefined) {
    fields.description = data.description;
  }

  if (Object.keys(fields).length === 0) throw { status: 400, message: "No fields to update" };

  const updated = await db.updateProject(id, fields);
  if (!updated) throw { status: 404, message: "Project not found" };
  return updated;
}

export async function deleteProject(id: number, actor: { id: number; role: string } | undefined) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid project ID" };
  const currentUser = assertActor(actor);
  const project = await db.getProjectById(id);
  if (!project) throw { status: 404, message: "Project not found" };
  if (!canManageProject(currentUser, project)) throw { status: 403, message: "You do not have permission to delete this project" };

  const deleted = await db.deleteProject(id);
  if (!deleted) throw { status: 404, message: "Project not found" };
  return deleted;
}
