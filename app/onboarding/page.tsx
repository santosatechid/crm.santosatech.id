import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) redirect("/auth");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { clientId: true },
  });

  if (user?.clientId) redirect("/dashboard");

  return (
    <OnboardingShell
      step="Langkah 1 dari 1 · ± 1 menit"
      title="Buat workspace kantor Anda"
      description="Workspace menampung semua klien, invoice, dan tugas tim. Isi sekali, langsung bisa dipakai — detail lain bisa dilengkapi nanti."
    >
      <OnboardingForm defaultName={session.user.name} defaultEmail={session.user.email} />
    </OnboardingShell>
  );
}
