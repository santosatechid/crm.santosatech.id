import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const activitySchema = z.object({
  text: z.string().trim().min(2, "Catatan minimal 2 karakter"),
  kind: z.string().trim().default("note"),
  author: z.string().trim().default("Anda"),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withWorkspace(request, async ({ clientId }) => {
    const customer = await prisma.customer.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true },
    });
    if (!customer) {
      return Response.json({ success: false, message: "Klien tidak ditemukan" }, { status: 404 });
    }

    const parsed = await parseJson(request, activitySchema);
    if (parsed.response) return parsed.response;

    const activity = await prisma.activity.create({
      data: { customerId: id, ...parsed.data },
    });
    return Response.json({ success: true, data: activity }, { status: 201 });
  });
}
