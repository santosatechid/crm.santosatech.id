import { type ComponentType } from "react";

import { CrmPreview } from "@/components/landing/mock/CrmPreview";
import { InvoicePreview } from "@/components/landing/mock/InvoicePreview";
import { ModuleCard } from "@/components/landing/mock/ModuleCard";
import { TaskBoardPreview } from "@/components/landing/mock/TaskBoardPreview";
import { MODULES } from "@/components/landing/content";
import { Section } from "@/components/landing/ui/Section";
import { SectionHeading } from "@/components/landing/ui/SectionHeading";

const PREVIEWS: Record<string, ComponentType> = {
  crm: CrmPreview,
  invoice: InvoicePreview,
  tugas: TaskBoardPreview,
};

/** The three product modules with their previews. */
export function Modules() {
  return (
    <Section id="modul" className="flex flex-col gap-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <SectionHeading
          eyebrow="TIGA MODUL"
          title="Satu workspace untuk klien, tagihan, dan pekerjaan tim."
          className="max-w-[760px]"
        />
        <p className="max-w-[400px] text-[15px] leading-6 text-[#EBEBF5]/65">
          Setiap modul berdiri sendiri, tetapi datanya saling terhubung: klien punya tugas, tugas
          menghasilkan invoice, invoice punya pembayaran.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {MODULES.map((module) => {
          const Preview = PREVIEWS[module.id];
          return (
            <ModuleCard
              key={module.id}
              icon={module.icon}
              tag={module.tag}
              title={module.title}
              desc={module.desc}
            >
              <Preview />
            </ModuleCard>
          );
        })}
      </div>
    </Section>
  );
}
