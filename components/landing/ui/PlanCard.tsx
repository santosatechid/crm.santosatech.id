import { Check } from "lucide-react";

import { Cta } from "@/components/ui/cta";
import { cn } from "@/lib/shadcn/utils";

/** One pricing plan: name, audience, price, CTA, feature list. */
export function PlanCard({
  name,
  who,
  badge,
  features,
  cta,
  highlight = false,
}: {
  name: string;
  who: string;
  badge?: string;
  features: string[];
  cta: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-[22px] rounded-[28px] p-7 lg:p-[30px]",
        highlight
          ? "border border-[#7FB8FF]/40 bg-[#0A84FF]/12 shadow-[0_1px_2px_rgba(0,0,0,0.45),0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-[14px]"
          : "lg-glass bg-white/[0.06]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[21px] font-semibold tracking-[-0.3px]">{name}</h3>
          <p className="mt-0.5 text-[13px] text-[#EBEBF5]/35">{who}</p>
        </div>
        {badge && (
          <span className="rounded-full bg-[#0A84FF] px-2.5 py-1 text-[11px] font-semibold">
            {badge}
          </span>
        )}
      </div>

      <div className="flex items-end gap-2">
        <p className="text-[40px] leading-none font-semibold tracking-[-1.2px]">Gratis</p>
        <p className="pb-2 text-[13px] text-[#EBEBF5]/35">selama beta tertutup</p>
      </div>

      <Cta
        href="/auth"
        variant={highlight ? "primary" : "ghost"}
        size="block"
        className={highlight ? "shadow-[0_8px_26px_rgba(10,132,255,0.4)]" : undefined}
      >
        {cta}
      </Cta>

      <ul>
        {features.map((feature) => (
          <li key={feature} className="lg-hairline flex items-center gap-2.5 py-[11px]">
            <Check
              className={cn(
                "size-3.5 shrink-0",
                highlight ? "text-[#0A84FF]" : "text-[#EBEBF5]/65",
              )}
              strokeWidth={3}
            />
            <p className="text-sm text-[#EBEBF5]/65">{feature}</p>
          </li>
        ))}
      </ul>

      <p className="text-[12px] leading-[17px] text-[#EBEBF5]/35">
        Harga final ditentukan setelah validasi dengan kantor pengguna beta.
      </p>
    </div>
  );
}
