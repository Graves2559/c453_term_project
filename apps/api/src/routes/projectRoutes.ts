import express from "express";
import * as svc from "../services/projectService";

const router = express.Router();

router.get("/", async (req: any, res, next) => {
  try {
    const ownerId = req.user?.id;
    const projects = await svc.listProjects(ownerId);
    res.json(projects);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.get("/:id", async (req: any, res, next) => {
  try {
    const project = await svc.getProject(Number(req.params.id));
    // Only return if owner matches the requester
    if (project.ownerId !== req.user?.id) return res.status(404).json({ status: "error", message: "Project not found" });
    res.json(project);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.post("/", async (req: any, res, next) => {
  try {
    const ownerId = req.user?.id;
    const project = await svc.createProject(req.body, ownerId);
    res.status(201).json(project);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

export default router;
