-- CreateEnum
CREATE TYPE "MoneyCurrency" AS ENUM ('IQD', 'USD');

-- CreateEnum
CREATE TYPE "PurchasePaymentStatus" AS ENUM ('UNPAID', 'PARTIALLY_PAID', 'PAID');

-- CreateEnum
CREATE TYPE "RecordStatus" AS ENUM ('ACTIVE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SupplierPaymentMethod" AS ENUM ('CASH', 'BANK_TRANSFER', 'OTHER');

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "contactPerson" TEXT,
    "notes" TEXT,
    "openingBalanceIqd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "openingBalanceUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_purchases" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "purchaseDate" TIMESTAMP(3) NOT NULL,
    "currency" "MoneyCurrency" NOT NULL,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "paidAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paymentStatus" "PurchasePaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "notes" TEXT,
    "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "cancelledAt" TIMESTAMP(3),
    "cancelReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "companyId" TEXT NOT NULL,

    CONSTRAINT "company_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_purchase_items" (
    "id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" DOUBLE PRECISION NOT NULL,
    "lineTotal" DOUBLE PRECISION NOT NULL,
    "productName" TEXT NOT NULL,
    "productSku" TEXT NOT NULL,
    "purchaseId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,

    CONSTRAINT "company_purchase_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_payments" (
    "id" TEXT NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "allocatedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "advanceAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "currency" "MoneyCurrency" NOT NULL,
    "method" "SupplierPaymentMethod" NOT NULL DEFAULT 'CASH',
    "referenceNumber" TEXT,
    "notes" TEXT,
    "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "cancelledAt" TIMESTAMP(3),
    "cancelReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "companyId" TEXT NOT NULL,

    CONSTRAINT "company_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_payment_allocations" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentId" TEXT NOT NULL,
    "purchaseId" TEXT NOT NULL,

    CONSTRAINT "company_payment_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "companies_name_idx" ON "companies"("name");

-- CreateIndex
CREATE INDEX "companies_isActive_idx" ON "companies"("isActive");

-- CreateIndex
CREATE INDEX "companies_createdAt_idx" ON "companies"("createdAt");

-- CreateIndex
CREATE INDEX "company_purchases_companyId_idx" ON "company_purchases"("companyId");

-- CreateIndex
CREATE INDEX "company_purchases_purchaseDate_idx" ON "company_purchases"("purchaseDate");

-- CreateIndex
CREATE INDEX "company_purchases_status_idx" ON "company_purchases"("status");

-- CreateIndex
CREATE INDEX "company_purchases_currency_idx" ON "company_purchases"("currency");

-- CreateIndex
CREATE INDEX "company_purchases_paymentStatus_idx" ON "company_purchases"("paymentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "company_purchases_companyId_invoiceNumber_key" ON "company_purchases"("companyId", "invoiceNumber");

-- CreateIndex
CREATE INDEX "company_purchase_items_purchaseId_idx" ON "company_purchase_items"("purchaseId");

-- CreateIndex
CREATE INDEX "company_purchase_items_productId_idx" ON "company_purchase_items"("productId");

-- CreateIndex
CREATE INDEX "company_payments_companyId_idx" ON "company_payments"("companyId");

-- CreateIndex
CREATE INDEX "company_payments_paymentDate_idx" ON "company_payments"("paymentDate");

-- CreateIndex
CREATE INDEX "company_payments_status_idx" ON "company_payments"("status");

-- CreateIndex
CREATE INDEX "company_payments_currency_idx" ON "company_payments"("currency");

-- CreateIndex
CREATE UNIQUE INDEX "company_payments_companyId_referenceNumber_key" ON "company_payments"("companyId", "referenceNumber");

-- CreateIndex
CREATE INDEX "company_payment_allocations_paymentId_idx" ON "company_payment_allocations"("paymentId");

-- CreateIndex
CREATE INDEX "company_payment_allocations_purchaseId_idx" ON "company_payment_allocations"("purchaseId");

-- CreateIndex
CREATE UNIQUE INDEX "company_payment_allocations_paymentId_purchaseId_key" ON "company_payment_allocations"("paymentId", "purchaseId");

-- AddForeignKey
ALTER TABLE "company_purchases" ADD CONSTRAINT "company_purchases_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_purchase_items" ADD CONSTRAINT "company_purchase_items_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "company_purchases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_purchase_items" ADD CONSTRAINT "company_purchase_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_payments" ADD CONSTRAINT "company_payments_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_payment_allocations" ADD CONSTRAINT "company_payment_allocations_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "company_payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_payment_allocations" ADD CONSTRAINT "company_payment_allocations_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "company_purchases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
