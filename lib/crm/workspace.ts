import "server-only";

import { headers } from "next/headers";

import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

export type Workspace = {
  userId: string;
  clientId: string;
  name: string;
  email: string;
};

/**
 * Resolves the signed-in user's workspace (the `Client` row). Pages redirect
 * when this returns null; API routes answer 401.
 */
export async function getWorkspace(request?: Request): Promise<Workspace | null> {
  const requestHeaders = request?.headers ?? (await headers());
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session?.user) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { clientId: true, name: true, email: true },
  });
  if (!user?.clientId) return null;

  return {
    userId: session.user.id,
    clientId: user.clientId,
    name: user.name,
    email: user.email,
  };
}

/** JSON 401 answer for route handlers that need a workspace. */
export function unauthorizedWorkspace() {
  return Response.json(
    { success: false, message: "Sesi atau workspace tidak ditemukan" },
    { status: 401 },
  );
}
