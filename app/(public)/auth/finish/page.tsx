import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

/**
 * Titik tujuan tunggal setelah masuk lewat OTP atau Google. Satu tempat yang
 * memutuskan: lanjut ke tujuan awal, terima undangan, buat workspace, atau
 * dasbor. Tanpa ini, tiap jalur masuk harus mengulang logika yang sama.
 */
export default async function AuthFinishPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/auth");

  const { next } = await searchParams;
  if (!session.user.name?.trim()) redirect("/auth/verify?profile=1");
  if (next && next.startsWith("/") && !next.startsWith("//")) redirect(next);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { clientId: true, userData: { select: { clientId: true } } },
  });

  if (!user?.clientId && !user?.userData?.clientId) {
    const invite = await prisma.workspaceInvite.findFirst({
      where: { email: session.user.email.toLowerCase(), status: "Menunggu" },
      orderBy: { createdAt: "desc" },
      select: { token: true },
    });
    if (invite) redirect(`/invite/${invite.token}`);
    redirect("/onboarding");
  }

  redirect("/dashboard");
}
