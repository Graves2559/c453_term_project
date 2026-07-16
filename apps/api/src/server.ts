import express from "express";
import { env } from "./config/env";
import { pool } from "./db/pool";

const app = express();

app.use(express.json());

// ISSUE: There is no handler for the root path (`/`). Hitting http://localhost:3000/ returns
// the default Express 404 response "Cannot GET /". Add a root route or redirect to `/health`
// if you expect the base URL to respond.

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
			status: "error",
			database: "disconnected",
		});
	}
});

import taskRouter from "./routes/taskRoutes";

app.use("/tasks", taskRouter);

// central error handler
app.use((err: any, _req: any, res: any, _next: any) => {
	console.error(err);
	if (err && err.status) return res.status(err.status).json({ status: "error", message: err.message });
	res.status(500).json({ status: "error", message: "Internal server error" });
});

app.listen(env.port, () => {
	// INFO: server listens on the port configured in `env.port` (default 3000).
	// Potential port conflict: if you run a frontend dev server (create-react-app/Vite)
	// it may also try to use port 3000. Change `PORT` in the root .env if needed.
	console.log(`Server running at http://localhost:${env.port}`);
});
