-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "accountName" TEXT,
ADD COLUMN     "accountNumber" TEXT,
ADD COLUMN     "bank" TEXT,
ADD COLUMN     "branch" TEXT,
ADD COLUMN     "invoiceColor" TEXT NOT NULL DEFAULT '#0A84FF';
