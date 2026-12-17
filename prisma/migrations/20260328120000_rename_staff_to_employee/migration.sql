-- Rename STAFF role to EMPLOYEE
ALTER TYPE "Role" RENAME VALUE 'STAFF' TO 'EMPLOYEE';

-- Update default for users.role
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'EMPLOYEE';