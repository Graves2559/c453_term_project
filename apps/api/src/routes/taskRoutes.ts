import express from "express";
import * as svc from "../services/taskService";

const router = express.Router();

router.get("/", async (req: any, res) => {
  const tasks = await svc.listTasks(req.user);
  res.json(tasks);
});

router.get("/:id", async (req: any, res) => {
  const task = await svc.getTask(Number(req.params.id), req.user);
  res.json(task);
});

router.post("/", async (req: any, res) => {
  const task = await svc.createTask(req.body, req.user);
  res.status(201).json(task);
});

router.patch("/:id", async (req: any, res) => {
  const updated = await svc.updateTask(Number(req.params.id), req.body, req.user);
  res.json(updated);
});

router.delete("/:id", async (req: any, res) => {
  await svc.deleteTask(Number(req.params.id), req.user);
  res.json({ message: "Task deleted successfully" });
});

export default router;
