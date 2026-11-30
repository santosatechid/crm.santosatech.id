import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama kontak minimal 2 karakter"),
  role: z.string().trim().optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().optional(),
  isPrimary: z.boolean().default(false),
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

    const parsed = await parseJson(request, contactSchema);
    if (parsed.response) return parsed.response;

    if (parsed.data.isPrimary) {
      await prisma.contact.updateMany({ where: { customerId: id }, data: { isPrimary: false } });
    }

    const contact = await prisma.contact.create({
      data: {
        customerId: id,
        name: parsed.data.name,
        role: parsed.data.role,
        email: parsed.data.email || null,
        phone: parsed.data.phone,
        isPrimary: parsed.data.isPrimary,
      },
    });
    return Response.json({ success: true, data: contact }, { status: 201 });
  });
}
