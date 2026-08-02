import * as db from "../db/projects";

export async function listProjects(ownerId: number) {
  if (!Number.isInteger(ownerId) || ownerId < 1) throw { status: 400, message: "Invalid owner ID" };
  return db.listProjectsByOwner(ownerId);
}

export async function getProject(id: number) {
  if (!Number.isInteger(id) || id < 1) throw { status: 400, message: "Invalid project ID" };
  const p = await db.getProjectById(id);
  if (!p) throw { status: 404, message: "Project not found" };
  return p;
}

export async function createProject(data: { name?: string; description?: string }, ownerId: number) {
  if (!data.name) throw { status: 400, message: "Name is required" };
  return db.createProject(data.name, data.description ?? null, ownerId);
}
