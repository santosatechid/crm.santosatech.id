import { Mail, Plus } from "lucide-react";

import { CONTACT_EMAIL, FAQS } from "@/components/landing/content";
import { Section } from "@/components/landing/ui/Section";

/** FAQ list beside the contact block. */
export function Faq() {
  return (
    <Section id="faq" className="flex flex-col gap-10 lg:flex-row lg:gap-16">
      <div className="lg:w-[360px] lg:shrink-0">
        <p className="text-[12px] font-semibold tracking-[1.8px] text-[#EBEBF5]/40">FAQ</p>
        <h2 className="mt-3.5 text-[30px] leading-[1.16] font-semibold tracking-[-1.1px] lg:text-[38px] lg:leading-[44px] lg:tracking-[-1.2px]">
          Pertanyaan yang sering muncul.
        </h2>
        <p className="mt-3.5 text-sm leading-[22px] text-[#EBEBF5]/65">
          Belum terjawab? Kirim pertanyaan lewat email — kami balas dalam satu hari kerja.
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-3.5 inline-flex items-center gap-2 text-sm font-medium"
        >
          <Mail className="size-[15px] text-[#EBEBF5]/65" />
          {CONTACT_EMAIL}
        </a>
      </div>

      <div className="min-w-0 flex-1">
        {FAQS.map((item) => (
          <div key={item.q} className="lg-hairline flex gap-5 py-5">
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-semibold tracking-[-0.2px] lg:text-[18px]">{item.q}</p>
              <p className="mt-1.5 text-sm leading-[22px] text-[#EBEBF5]/65">{item.a}</p>
            </div>
            <Plus className="mt-1 size-4 shrink-0 text-[#EBEBF5]/35" />
          </div>
        ))}
      </div>
    </Section>
  );
}
