import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Check, Users } from "lucide-react";

import { InviteAccept } from "@/components/sign/InviteAccept";
import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

/**
 * Public invitation page. Tanpa sesi, kirim ke halaman masuk tunggal dengan
 * tujuan balik ke undangan ini; setelah kode/Google berhasil, resolvernya
 * mengembalikan pengguna ke sini.
 */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect(`/auth?next=/invite/${token}`);

  const invite = await prisma.workspaceInvite.findUnique({
    where: { token },
    include: { workspace: { select: { name: true } } },
  });
  if (!invite || invite.status !== "Menunggu") {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center bg-[#f6f8fc] px-4 text-neutral-900">
        <section className="w-full max-w-[440px] rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-[0_8px_30px_rgba(2,32,71,0.08)]">
          <p className="text-[15px] font-semibold">Undangan tidak berlaku</p>
          <p className="mt-1 text-[12px] text-neutral-500">
            Link sudah dipakai, dibatalkan, atau kedaluwarsa.
          </p>
          <Link href="/" className="mt-4 inline-block text-[12px] font-medium text-[#0a84ff]">
            Kembali ke beranda
          </Link>
        </section>
      </main>
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { clientId: true },
  });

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
            <Users className="size-4.5" />
          </span>
          <div>
            <p className="text-[10px] tracking-[0.12em] text-neutral-400 uppercase">Undangan workspace</p>
            <h1 className="text-[16px] font-semibold tracking-tight">Bergabung ke {invite.workspace.name}</h1>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              Masuk sebagai <span className="font-medium">{session.user.email}</span>
            </p>
          </div>
        </div>

        <div className="mt-5">
          {user?.clientId === invite.workspaceId ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[12px] text-green-800">
              <Check className="mt-0.5 size-3.5 shrink-0" />
              Anda sudah menjadi anggota workspace ini.
            </div>
          ) : (
            <InviteAccept token={token} workspace={invite.workspace.name} />
          )}
        </div>
      </section>

      <p className="mt-4 text-[10px] text-neutral-400">
        Undangan dikirim dari santosa · email harus cocok dengan yang diundang
      </p>
    </main>
  );
}
