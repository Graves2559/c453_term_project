import express from "express";
import { authorizeRoles } from "../middleware/authorize";
import * as svc from "../services/userService";

const router = express.Router();

router.get("/", authorizeRoles("admin"), async (_req, res) => {
	const users = await svc.listUsers();
	res.json(users);
});

export default router;