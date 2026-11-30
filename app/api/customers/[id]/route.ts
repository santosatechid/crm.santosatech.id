import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";
import { formatInitials } from "@/lib/crm/format";

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  industry: z.string().trim().nullable().optional(),
  email: z.string().trim().email().nullable().optional(),
  phone: z.string().trim().nullable().optional(),
  address: z.string().trim().nullable().optional(),
  status: z.enum(["Aktif", "Prospek", "Tidak aktif"]).optional(),
  tags: z.array(z.string()).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, updateSchema);
    if (parsed.response) return parsed.response;

    const existing = await prisma.customer.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true },
    });
    if (!existing) {
      return Response.json({ success: false, message: "Klien tidak ditemukan" }, { status: 404 });
    }

    const data = parsed.data.name
      ? { ...parsed.data, initials: formatInitials(parsed.data.name) }
      : parsed.data;

    const customer = await prisma.customer.update({ where: { id }, data });
    return Response.json({ success: true, data: customer });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const deleted = await prisma.customer.deleteMany({ where: { id, workspaceId: clientId } });
    if (deleted.count === 0) {
      return Response.json({ success: false, message: "Klien tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ success: true });
  });
}
