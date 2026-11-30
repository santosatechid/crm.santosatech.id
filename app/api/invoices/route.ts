import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";
import { nextInvoiceNumber } from "@/lib/crm/format";

const itemSchema = z.object({
  description: z.string().trim().min(1),
  qty: z.number().positive(),
  price: z.number().nonnegative(),
});

const createSchema = z.object({
  customerId: z.string().min(1, "Klien wajib dipilih"),
  number: z.string().trim().optional(),
  issueDate: z.string().datetime().optional(),
  dueDate: z.string().datetime(),
  status: z.enum(["Draft", "Terkirim", "Sebagian", "Lunas", "Jatuh tempo", "Dibatalkan"]).default("Draft"),
  note: z.string().optional(),
  items: z.array(itemSchema).min(1, "Minimal satu item"),
});

export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const invoices = await prisma.invoice.findMany({
      where: { workspaceId: clientId },
      include: { customer: { select: { name: true } }, payments: true },
      orderBy: { issueDate: "desc" },
    });
    return Response.json({ success: true, data: invoices });
  });
}

export async function POST(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, createSchema);
    if (parsed.response) return parsed.response;
    const input = parsed.data;

    const customer = await prisma.customer.findFirst({
      where: { id: input.customerId, workspaceId: clientId },
      select: { id: true },
    });
    if (!customer) {
      return Response.json({ success: false, message: "Klien tidak ditemukan" }, { status: 404 });
    }

    const workspace = await prisma.client.findUnique({
      where: { id: clientId },
      select: { invoicePrefix: true },
    });
    const prefix = workspace?.invoicePrefix ?? "INV-{tahun}-{urut}";

    const last = await prisma.invoice.findFirst({
      where: { workspaceId: clientId },
      orderBy: { createdAt: "desc" },
      select: { number: true },
    });
    let number = input.number?.trim() || nextInvoiceNumber(last?.number, undefined, prefix);

    const data = {
      workspaceId: clientId,
      customerId: input.customerId,
      issueDate: input.issueDate ? new Date(input.issueDate) : new Date(),
      dueDate: new Date(input.dueDate),
      status: input.status,
      note: input.note,
      items: input.items,
    };

    // Nomor bisa bentrok saat dua orang menyimpan hampir bersamaan: coba
    // urutan berikutnya sebelum menyerahkan error unique ke klien.
    for (let attempt = 0; ; attempt += 1) {
      try {
        const invoice = await prisma.invoice.create({ data: { ...data, number } });
        return Response.json({ success: true, data: invoice }, { status: 201 });
      } catch (error) {
        const unique = (error as { code?: unknown }).code === "P2002";
        if (attempt >= 2 || unique === false || input.number?.trim()) throw error;
        number = nextInvoiceNumber(number, undefined, prefix);
      }
    }
  });
}
