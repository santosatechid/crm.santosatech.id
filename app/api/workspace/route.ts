import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const hex = /^#[0-9a-fA-F]{6}$/;

const updateSchema = z.object({
  name: z.string().trim().min(2, "Nama workspace minimal 2 karakter").optional(),
  email: z.string().trim().email("Format email belum benar").nullable().optional(),
  phone: z.string().trim().nullable().optional(),
  address: z.string().trim().nullable().optional(),
  logoUrl: z.string().trim().max(2_000_000, "Logo terlalu besar").nullable().optional(),
  signatureUrl: z.string().trim().max(2_000_000, "Tanda tangan terlalu besar").nullable().optional(),
  signerName: z.string().trim().max(120).nullable().optional(),
  signerTitle: z.string().trim().max(120).nullable().optional(),
  invoiceColor: z.string().regex(hex, "Warna harus format #RRGGBB").optional(),
  bank: z.string().trim().nullable().optional(),
  accountNumber: z.string().trim().nullable().optional(),
  accountName: z.string().trim().nullable().optional(),
  branch: z.string().trim().nullable().optional(),
  invoicePrefix: z.string().trim().min(1, "Prefix tidak boleh kosong").optional(),
  taxDefault: z.string().trim().min(1).optional(),
  paymentTerm: z.string().trim().min(1).optional(),
});

const SETTINGS_FIELDS = {
  name: true,
  slug: true,
  email: true,
  phone: true,
  address: true,
  logoUrl: true,
  signatureUrl: true,
  signerName: true,
  signerTitle: true,
  invoiceColor: true,
  bank: true,
  accountNumber: true,
  accountName: true,
  branch: true,
  invoicePrefix: true,
  taxDefault: true,
  paymentTerm: true,
  isActive: true,
} as const;

export async function PATCH(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, updateSchema);
    if (parsed.response) return parsed.response;

    const workspace = await prisma.client.update({
      where: { id: clientId },
      data: parsed.data,
      select: SETTINGS_FIELDS,
    });
    return Response.json({ success: true, data: workspace });
  });
}
