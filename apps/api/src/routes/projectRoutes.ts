import express from "express";
import * as svc from "../services/projectService";

const router = express.Router();

router.get("/", async (req: any, res) => {
  const projects = await svc.listProjects(req.user);
  res.json(projects);
});

router.get("/:id", async (req: any, res) => {
  const project = await svc.getProject(Number(req.params.id), req.user);
  res.json(project);
});

router.post("/", async (req: any, res) => {
  const project = await svc.createProject(req.body, req.user);
  res.status(201).json(project);
});

router.patch("/:id", async (req: any, res) => {
  const project = await svc.updateProject(Number(req.params.id), req.body, req.user);
  res.json(project);
});

router.delete("/:id", async (req: any, res) => {
  await svc.deleteProject(Number(req.params.id), req.user);
  res.json({ message: "Project deleted successfully" });
});

export default router;
