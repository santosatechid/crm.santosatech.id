-- CreateTable
CREATE TABLE "workspace_logs" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "status" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workspace_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "workspace_logs_workspaceId_createdAt_idx" ON "workspace_logs"("workspaceId", "createdAt");

-- AddForeignKey
ALTER TABLE "workspace_logs" ADD CONSTRAINT "workspace_logs_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;
