import express from "express";
import { env } from "./config/env";
import { pool } from "./db/pool";
import authRouter from "./routes/authRoutes";
import projectRouter from "./routes/projectRoutes";
import taskRouter from "./routes/taskRoutes";
import userRouter from "./routes/userRoutes";
import { authMiddleware } from "./middleware/auth";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
	res.redirect("/health");
});

app.get("/health", (_req, res) => {
	res.json({
		status: "ok",
		service: "cs453-api",
	});
});

app.get("/db-health", async (_req, res) => {
	try {
		const result = await pool.query("SELECT NOW() AS current_time");
		res.json({
			status: "ok",
			database: "connected",
			currentTime: result.rows[0].current_time,
		});
	} catch (error) {
		console.error("Database health check failed:", error);
		res.status(500).json({
			error: "Database connection failed",
		});
	}
});

app.use("/auth", authRouter);
app.use("/tasks", authMiddleware, taskRouter);
app.use("/projects", authMiddleware, projectRouter);
app.use("/users", authMiddleware, userRouter);

app.use((err: any, _req: any, res: any, _next: any) => {
	console.error(err);
	const status = typeof err?.status === "number" ? err.status : 500;
	const message = typeof err?.message === "string" && err.message.trim() !== "" ? err.message : "Internal server error";
	if (status === 500) {
		res.status(500).json({ error: "Internal server error" });
		return;
	}
	res.status(status).json({ error: message });
});

app.listen(env.port, () => {
	// INFO: server listens on the port configured in `env.port` (default 3000).
	// Potential port conflict: if you run a frontend dev server (create-react-app/Vite)
	// it may also try to use port 3000. Change `PORT` in the root .env if needed.
	console.log(`Server running at http://localhost:${env.port}`);
});
