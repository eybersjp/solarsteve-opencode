-- Phase 4: Tasks & Collaboration
-- Additive migrations only - does not drop data

-- 1. Add cancelled to task_status enum
ALTER TYPE task_status ADD VALUE IF NOT EXISTS 'cancelled';

-- 2. Add completed_at to project_tasks
ALTER TABLE project_tasks ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- 3. Add indexes for task queries
CREATE INDEX IF NOT EXISTS idx_project_tasks_status ON project_tasks(status);
CREATE INDEX IF NOT EXISTS idx_project_tasks_due_date ON project_tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_project_tasks_created_at ON project_tasks(created_at);
