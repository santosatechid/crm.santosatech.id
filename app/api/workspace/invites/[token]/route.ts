import { headers } from "next/headers";

import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

/** Accepts an invite for the signed-in user whose email matches. */
export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Masuk atau daftar dulu dengan email yang diundang." },
      { status: 401 },
    );
  }

  const invite = await prisma.workspaceInvite.findUnique({
    where: { token },
    include: { workspace: { select: { id: true, name: true } } },
  });
  if (!invite || invite.status !== "Menunggu") {
    return Response.json({ success: false, message: "Undangan tidak valid." }, { status: 404 });
  }
  if (invite.email !== session.user.email.toLowerCase()) {
    return Response.json(
      { success: false, message: "Masuk dengan email yang diundang untuk menerima undangan." },
      { status: 403 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { clientId: true },
  });
  if (user?.clientId && user.clientId !== invite.workspaceId) {
    return Response.json(
      { success: false, message: "Akun ini sudah terdaftar di workspace lain." },
      { status: 400 },
    );
  }

  const role = await prisma.role.upsert({
    where: { clientId_name: { clientId: invite.workspaceId, name: invite.role } },
    create: { clientId: invite.workspaceId, name: invite.role, description: invite.role, permissions: [] },
    update: {},
  });

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { clientId: invite.workspaceId },
    }),
    prisma.userData.create({
      data: {
        userId: session.user.id,
        clientId: invite.workspaceId,
        name: session.user.name,
        email: session.user.email,
        roleId: role.id,
      },
    }),
    prisma.workspaceInvite.update({
      where: { id: invite.id },
      data: { status: "Diterima", acceptedAt: new Date() },
    }),
  ]);

  return Response.json({
    success: true,
    data: { workspace: invite.workspace.name },
  });
}
