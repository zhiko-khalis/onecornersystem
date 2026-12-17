-- AlterEnum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'HIGH_EMPLOYEE';

-- AlterTable
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "highEmployeePrice" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- Backfill: existing products use the same selling price for High Employee
UPDATE "products" SET "highEmployeePrice" = "price" WHERE "highEmployeePrice" = 0;
