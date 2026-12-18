-- AlterTable
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "minPrice" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- Backfill: existing products use cost as the minimum selling price
UPDATE "products" SET "minPrice" = "cost" WHERE "minPrice" = 0;
