# cs453-api — README

This README explains how to get the API running locally from a fresh clone.

Requirements
- Node 18+ and npm
- Docker & docker-compose (PostgreSQL)
- Optional: `psql` client

1) Install dependencies

```bash
npm --prefix apps/api install
```

2) Configure database connection

Create a `.env` in the repository root with at least:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cs453
```

3) Start the database

```bash
npm run db:start
# or: docker compose up -d
```

4) Create tables

Apply the schema in `database/schema.sql`:

```bash
psql "$DATABASE_URL" -f database/schema.sql
```

Or inside the DB container:

```bash
cat database/schema.sql | docker compose exec -T db psql -U postgres -d cs453
```

5) Start the server

Development (reloads on change):

```bash
npm --prefix apps/api run dev
```

Build + run:

```bash
npm --prefix apps/api run build
npm --prefix apps/api run start
```

6) Tests

If tests exist in `apps/api`, run:

```bash
npm --prefix apps/api run test
```

7) Routes (examples)

- Health

```bash
curl -i http://localhost:3000/health
```

- DB health

```bash
curl -i http://localhost:3000/db-health
```

- List tasks

```bash
curl -i http://localhost:3000/tasks
```

- Get task

```bash
curl -i http://localhost:3000/tasks/1
```

- Create task (title required)

```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"My task","description":"desc"}'
```

- Update task (partial)

```bash
curl -i -X PATCH http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

- Delete task

```bash
curl -i -X DELETE http://localhost:3000/tasks/1
```

8) Notes and troubleshooting
- If you see `Cannot GET /`, use `/health` — the server may not have a root UI.
- Change `PORT` in `.env` if port 3000 is in use.
- Ensure `database/schema.sql` has been applied before using the tasks routes.

Files of interest
- `apps/api/src/server.ts` — app entry (mounts routes)
- `apps/api/src/routes/taskRoutes.ts` — route handlers (thin)
- `apps/api/src/services/taskService.ts` — validation + business logic
- `apps/api/src/db/tasks.ts` — SQL queries
