import Link from "next/link";
import { notFound } from "next/navigation";
import { FileSignature, ShieldCheck } from "lucide-react";

import { SignForm } from "@/components/sign/SignForm";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

/**
 * Public signing page. Anyone holding the linkToken can sign the document
 * once; after signing the token is deleted and the link dies.
 */
export default async function SignPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const document = await prisma.document.findUnique({
    where: { linkToken: token },
    include: {
      workspace: { select: { name: true } },
      customer: { select: { name: true } },
    },
  });
  if (!document) notFound();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#f6f8fc] px-4 py-10 text-neutral-900">
      <Link href="/" className="mb-6 flex items-center gap-2 text-[15px] font-semibold tracking-tight">
        <span className="flex size-7 items-center justify-center rounded-lg bg-[#0a84ff] text-[13px] font-bold text-white">
          S
        </span>
        santosa
      </Link>

      <section className="w-full max-w-[440px] rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_8px_30px_rgba(2,32,71,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#0a84ff]/10 text-[#0a84ff]">
            <FileSignature className="size-4.5" />
          </span>
          <div>
            <p className="text-[10px] tracking-[0.12em] text-neutral-400 uppercase">
              {document.kind} · {document.number}
            </p>
            <h1 className="text-[16px] font-semibold tracking-tight">{document.title}</h1>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              {document.workspace.name}
              {document.customer?.name ? ` → ${document.customer.name}` : ""}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <SignForm
            token={token}
            status={document.status}
            signerName={document.signerName}
            signedAt={document.signedAt}
          />
        </div>

        <div className="mt-5 flex items-start gap-2 border-t border-neutral-100 pt-3 text-[10px] leading-relaxed text-neutral-400">
          <ShieldCheck className="mt-0.5 size-3 shrink-0" />
          Penandatanganan tercatat dengan nama, waktu, dan hash dokumen. Link hanya berlaku
          sekali dan langsung mati setelah ditandatangani.
        </div>
      </section>

      <p className="mt-4 text-[10px] text-neutral-400">
        Dikirim dari santosa · satu link, satu tanda tangan
      </p>
    </main>
  );
}
