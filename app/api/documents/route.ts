import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const createSchema = z.object({
  title: z.string().trim().min(2, "Judul dokumen minimal 2 karakter"),
  kind: z.enum(["Perjanjian", "PRD request", "Berita acara", "Proposal"]).default("Proposal"),
  customerId: z.string().nullable().optional(),
  status: z.enum(["Draf", "Menunggu", "Ditandatangani", "Kedaluwarsa"]).default("Draf"),
});

export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const documents = await prisma.document.findMany({
      where: { workspaceId: clientId },
      include: { customer: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return Response.json({ success: true, data: documents });
  });
}

export async function POST(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, createSchema);
    if (parsed.response) return parsed.response;

    const year = new Date().getFullYear();
    const count = await prisma.document.count({ where: { workspaceId: clientId } });
    const number = `DOC-${year}-${String(count + 1).padStart(4, "0")}`;

    const document = await prisma.document.create({
      data: {
        workspaceId: clientId,
        customerId: parsed.data.customerId ?? null,
        number,
        title: parsed.data.title,
        kind: parsed.data.kind,
        status: parsed.data.status,
        linkToken: crypto.randomUUID(),
      },
    });
    return Response.json({ success: true, data: document }, { status: 201 });
  });
}
