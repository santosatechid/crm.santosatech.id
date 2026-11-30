-- AlterTable
ALTER TABLE "user" ADD COLUMN "phone" TEXT;

-- CreateIndex
CREATE INDEX "user_phone_idx" ON "user"("phone");
