import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const createSchema = z.object({
  name: z.string().trim().min(2, "Nama klien minimal 2 karakter"),
  initials: z.string().trim().max(3).optional(),
  industry: z.string().trim().optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  status: z.enum(["Aktif", "Prospek", "Tidak aktif"]).default("Prospek"),
  tags: z.array(z.string()).default([]),
});

export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const customers = await prisma.customer.findMany({
      where: { workspaceId: clientId },
      include: { contacts: true },
      orderBy: { name: "asc" },
    });
    return Response.json({ success: true, data: customers });
  });
}

export async function POST(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, createSchema);
    if (parsed.response) return parsed.response;
    const input = parsed.data;

    const initials =
      input.initials?.toUpperCase() ||
      input.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const customer = await prisma.customer.create({
      data: {
        workspaceId: clientId,
        name: input.name,
        initials,
        industry: input.industry,
        email: input.email || null,
        phone: input.phone,
        address: input.address,
        status: input.status,
        tags: input.tags,
      },
    });

    return Response.json({ success: true, data: customer }, { status: 201 });
  });
}
