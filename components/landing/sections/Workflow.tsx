import { ChevronRight } from "lucide-react";

import { WORKFLOW } from "@/components/landing/content";
import { Section } from "@/components/landing/ui/Section";
import { SectionHeading } from "@/components/landing/ui/SectionHeading";

/** Four-step flow from client to payment. */
export function Workflow() {
  return (
    <Section id="alur-kerja" className="flex flex-col gap-10">
      <SectionHeading
        eyebrow="ALUR KERJA"
        title="Satu siklus: klien baru sampai lunas."
        lede="Empat langkah yang dulu tersebar di empat aplikasi berbeda. Sekarang saling terhubung — data klien mengalir ke tugas, tugas menjadi invoice, invoice menjadi pembayaran."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {WORKFLOW.map((item, index) => (
          <div key={item.step} className="flex flex-1 items-center gap-3">
            <div className="lg-glass flex h-full flex-1 flex-col gap-3 rounded-[22px] bg-white/[0.05] p-[22px]">
              <div className="flex items-center justify-between">
                <span className="lg-glass-soft grid size-8 place-items-center rounded-[11px] bg-white/[0.09]">
                  <item.icon className="size-[15px]" />
                </span>
                <span className="text-[13px] font-semibold text-[#EBEBF5]/35">{item.step}</span>
              </div>
              <p className="text-[19px] font-semibold tracking-[-0.2px]">{item.title}</p>
              <p className="text-[13px] leading-5 text-[#EBEBF5]/65">{item.desc}</p>
            </div>
            {index < WORKFLOW.length - 1 && (
              <ChevronRight className="hidden size-4 shrink-0 text-[#EBEBF5]/35 lg:block" />
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}
