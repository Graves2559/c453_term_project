import express from "express";
import * as svc from "../services/taskService";

const router = express.Router();

router.get("/", async (req: any, res, next) => {
  try {
    const userId = req.user?.id;
    const tasks = await svc.listTasks(userId);
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const task = await svc.getTask(Number(req.params.id));
    res.json(task);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const task = await svc.createTask(req.body);
    res.status(201).json(task);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const updated = await svc.updateTask(Number(req.params.id), req.body);
    res.json(updated);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await svc.deleteTask(Number(req.params.id));
    res.json({ status: "success", message: "Task deleted successfully" });
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

export default router;
