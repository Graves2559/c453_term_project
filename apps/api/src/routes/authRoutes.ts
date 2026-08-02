import express from "express";
import * as svc from "../services/authService";

const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const user = await svc.register(req.body);
    res.status(201).json(user);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const result = await svc.login(req.body);
    res.json(result);
  } catch (err: any) {
    if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
    next(err);
  }
});

export default router;
