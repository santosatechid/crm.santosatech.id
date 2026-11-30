import { createHash } from "node:crypto";
import { z } from "zod";

import { prisma } from "@/services/prisma";

/** Public document info behind a signing link. Bumps the opened counter. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const document = await prisma.document.findUnique({
    where: { linkToken: token },
    include: {
      workspace: { select: { name: true } },
      customer: { select: { name: true } },
    },
  });
  if (!document) {
    return Response.json({ success: false, message: "Link tidak ditemukan" }, { status: 404 });
  }

  await prisma.document.update({
    where: { id: document.id },
    data: { openedCount: { increment: 1 }, openedAt: new Date() },
  });

  return Response.json({
    success: true,
    data: {
      title: document.title,
      number: document.number,
      kind: document.kind,
      status: document.status,
      workspace: document.workspace.name,
      customer: document.customer?.name ?? null,
      signedAt: document.signedAt,
      signerName: document.signerName,
    },
  });
}

const signSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  signature: z.string().trim().min(2, "Tulis tanda tangan Anda"),
  agreed: z.literal(true, { message: "Centang pernyataan persetujuan" }),
});

/** Records a signature, closes the link, and flips the document to signed. */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const document = await prisma.document.findUnique({
    where: { linkToken: token },
    select: { id: true, status: true },
  });
  if (!document) {
    return Response.json({ success: false, message: "Link tidak ditemukan" }, { status: 404 });
  }
  if (document.status === "Ditandatangani") {
    return Response.json({ success: false, message: "Dokumen sudah ditandatangani" }, { status: 400 });
  }
  if (document.status === "Kedaluwarsa") {
    return Response.json({ success: false, message: "Link sudah kedaluwarsa" }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ success: false, message: "Body JSON tidak valid" }, { status: 400 });
  }
  const parsed = signSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  const signedAt = new Date();
  const hash = createHash("sha256")
    .update(`${document.id}:${parsed.data.name}:${signedAt.toISOString()}`)
    .digest("hex");

  await prisma.document.update({
    where: { id: document.id },
    data: {
      status: "Ditandatangani",
      signerName: parsed.data.name,
      signedAt,
      signatureHash: hash,
      linkToken: null,
    },
  });

  return Response.json({ success: true, data: { hash, signedAt, signerName: parsed.data.name } });
}
