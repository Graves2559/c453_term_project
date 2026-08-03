
# CS453 Project Template

This repository contains the API and database pieces for the CS453/553
client/server project template. The current checkpoint demonstrates:

- JWT authentication
- role-based authorization with `user` and `admin`
- ownership checks for projects and tasks
- protected routes with correct `401`, `403`, and `404` responses

## Setup

Requirements:

- Node.js 18+
- npm
- Docker Desktop or Docker Engine
- PostgreSQL client tools such as `psql` are helpful but optional

1. Install dependencies.

```bash
npm install
npm --prefix apps/api install
```

2. Create your environment file.

Copy [`.env.example`](.env.example) to `.env` and set at least:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cs453
PORT=3000
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=1h
```

3. Start PostgreSQL.

```bash
npm run db:start
```

4. Create or refresh the tables.

```bash
psql "$DATABASE_URL" -f database/schema.sql
```

If you prefer to run SQL inside the Docker container, open a shell there and
run the same `psql` command against the database.

5. Start the API.

```bash
npm run dev
```

## Administrator Account

Register a normal user first, then promote that account in SQL:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'admin@example.com';
```

Run that command with `psql` after registration, or change the email to match
the account you want to promote.

## Authentication

### Register

`POST /auth/register`

Body:

```json
{
	"email": "user@example.com",
	"password": "secret",
	"name": "Optional display name"
}
```

`name` is optional. If omitted, the API uses the email prefix as the display
name.

### Login

`POST /auth/login`

Body:

```json
{
	"email": "user@example.com",
	"password": "secret"
}
```

The response includes a JWT. Send it on protected requests with:

```bash
Authorization: Bearer <token>
```

## Routes

Public routes:

- `GET /health`
- `GET /db-health`
- `POST /auth/register`
- `POST /auth/login`

Protected routes:

- `GET /projects`
- `GET /projects/:id`
- `POST /projects`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /users` `admin` only

## Authorization Rules

- Normal users are authenticated as `user`.
- New projects are owned by the user who created them.
- A normal user can view, update, and delete only their own projects.
- A normal user can create tasks only in projects they own.
- A normal user can view and manage only tasks in projects they own.
- An `admin` user can access and modify any project or task.
- `GET /users` requires the `admin` role.
- Requests without a valid token return `401`.
- Logged-in users without permission return `403`.
- Missing projects, tasks, or users return `404`.

## Validation and Error Handling

The API rejects bad input with JSON error responses. Examples:

- Registration requires `email` and `password`.
- Duplicate emails return `409`.
- Login with wrong credentials returns `401`.
- Project creation requires `name`.
- Task creation requires `title` and `projectId`.
- Invalid or missing JWTs return `401`.
- Unknown resources return `404`.
- Unexpected server errors return `500`.

## Manual Testing Plan

There are no automated tests in this checkpoint, so use the following manual
checks:

1. Register a user.

```bash
curl -i -X POST http://localhost:3000/auth/register \
	-H "Content-Type: application/json" \
	-d '{"email":"user@example.com","password":"secret"}'
```

2. Log in and capture the JWT.

```bash
curl -i -X POST http://localhost:3000/auth/login \
	-H "Content-Type: application/json" \
	-d '{"email":"user@example.com","password":"secret"}'
```

3. Call a protected route without a token and confirm `401`.

```bash
curl -i http://localhost:3000/projects
```

4. Call the same route with a valid token and confirm success.

```bash
curl -i http://localhost:3000/projects \
	-H "Authorization: Bearer <token>"
```

5. Create a project, then create a task in that project.

```bash
curl -i -X POST http://localhost:3000/projects \
	-H "Authorization: Bearer <token>" \
	-H "Content-Type: application/json" \
	-d '{"name":"First project"}'

curl -i -X POST http://localhost:3000/tasks \
	-H "Authorization: Bearer <token>" \
	-H "Content-Type: application/json" \
	-d '{"title":"First task","projectId":1}'
```

6. Confirm a normal user cannot access the admin-only route.

```bash
curl -i http://localhost:3000/users \
	-H "Authorization: Bearer <token>"
```

7. Promote an account to admin and confirm the same route succeeds.

```bash
psql "$DATABASE_URL" -c "UPDATE users SET role = 'admin' WHERE email = 'user@example.com';"
```

Then log in again and retry `GET /users`.

## Project Structure

- [apps/api/src/server.ts](apps/api/src/server.ts) wires the routes and error handler.
- [apps/api/src/middleware/auth.ts](apps/api/src/middleware/auth.ts) verifies JWTs.
- [apps/api/src/middleware/authorize.ts](apps/api/src/middleware/authorize.ts) checks roles.
- [apps/api/src/services](apps/api/src/services) holds validation and authorization logic.
- [apps/api/src/db](apps/api/src/db) holds SQL queries.
- [database/schema.sql](database/schema.sql) defines the tables and constraints.

## Notes

- Use [`.env.example`](.env.example) as the starting point for local config.
- Do not commit your real `.env`, database password, or JWT secret.
- The root `npm run dev` script delegates to the API package.