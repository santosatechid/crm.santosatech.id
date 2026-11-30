-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "invoicePrefix" TEXT NOT NULL DEFAULT 'INV-{tahun}-{urut}',
ADD COLUMN     "paymentTerm" TEXT NOT NULL DEFAULT '14 hari',
ADD COLUMN     "taxDefault" TEXT NOT NULL DEFAULT '11%';
