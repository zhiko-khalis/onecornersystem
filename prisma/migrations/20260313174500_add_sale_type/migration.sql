-- CreateEnum
CREATE TYPE "SaleType" AS ENUM ('POS', 'CARD', 'REPAIR');

-- AlterTable
ALTER TABLE "sales" ADD COLUMN "saleType" "SaleType" NOT NULL DEFAULT 'POS';