import express from "express";
import * as svc from "../services/authService";

const router = express.Router();

router.post("/register", async (req, res, next) => {
  const user = await svc.register(req.body);
  res.status(201).json(user);
});

router.post("/login", async (req, res, next) => {
  const result = await svc.login(req.body);
  res.json(result);
});

export default router;
