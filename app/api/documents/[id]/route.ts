import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const updateSchema = z.object({
  title: z.string().trim().min(2).optional(),
  kind: z.enum(["Perjanjian", "PRD request", "Berita acara", "Proposal"]).optional(),
  status: z.enum(["Draf", "Menunggu", "Ditandatangani", "Kedaluwarsa"]).optional(),
  customerId: z.string().nullable().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, updateSchema);
    if (parsed.response) return parsed.response;

    const existing = await prisma.document.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true },
    });
    if (!existing) {
      return Response.json({ success: false, message: "Dokumen tidak ditemukan" }, { status: 404 });
    }

    const document = await prisma.document.update({ where: { id }, data: parsed.data });
    return Response.json({ success: true, data: document });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const deleted = await prisma.document.deleteMany({ where: { id, workspaceId: clientId } });
    if (deleted.count === 0) {
      return Response.json({ success: false, message: "Dokumen tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ success: true });
  });
}
