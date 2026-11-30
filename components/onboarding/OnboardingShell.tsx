import { type ReactNode } from "react";

import { Brand } from "@/components/landing/ui/Brand";
import { GlassPanel, GlassPill } from "@/components/ui/glass";

/** Dark glass frame shared by the single-step onboarding screens. */
export function OnboardingShell({
  title,
  description,
  step,
  children,
}: {
  title: string;
  description: string;
  step: string;
  children: ReactNode;
}) {
  return (
    <main className="landing landing-canvas flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[520px]">
        <div className="mb-6 flex justify-center">
          <Brand />
        </div>

        <GlassPanel className="rounded-[28px] bg-white/[0.06] p-6 sm:p-8">
          <GlassPill className="gap-2 bg-white/[0.06] px-3 py-1.5 text-[11.5px] font-medium text-[#EBEBF5]/65">
            <span className="size-1.5 rounded-full bg-[#0A84FF]" />
            {step}
          </GlassPill>

          <h1 className="mt-4 text-[26px] leading-tight font-semibold tracking-[-0.6px] sm:text-[30px]">
            {title}
          </h1>
          <p className="mt-2 text-[13.5px] leading-[22px] text-[#EBEBF5]/55">{description}</p>

          <div className="mt-6">{children}</div>
        </GlassPanel>

        <p className="mt-4 text-center text-[11.5px] text-[#EBEBF5]/30">
          Bisa diubah kapan saja di Pengaturan · Profil kantor
        </p>
      </div>
    </main>
  );
}
