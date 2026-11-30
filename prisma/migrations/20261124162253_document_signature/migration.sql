-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "openedAt" TIMESTAMP(3),
ADD COLUMN     "openedCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "signatureHash" TEXT,
ADD COLUMN     "signedAt" TIMESTAMP(3),
ADD COLUMN     "signerName" TEXT;
