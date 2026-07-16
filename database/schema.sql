CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done');

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    -- ISSUE: `task_status` type is not defined in this file. Applying this SQL will fail
    -- with "type \"task_status\" does not exist" unless you either create the enum
    -- with `CREATE TYPE task_status AS ENUM (...)` or change this column to `TEXT`.
    -- Example fix: `status TEXT NOT NULL DEFAULT 'todo',` or add the CREATE TYPE above.
    status task_status NOT NULL DEFAULT 'todo',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
