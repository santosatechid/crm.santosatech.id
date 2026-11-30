import { type ElementType, type ReactNode } from "react";

import { cn } from "@/lib/shadcn/utils";

/** Glass card for one product module: icon, tag, title, copy, preview. */
export function ModuleCard({
  icon: Icon,
  tag,
  title,
  desc,
  children,
}: {
  icon: ElementType;
  tag: string;
  title: string;
  desc: string;
  children: ReactNode;
}) {
  return (
    <article className="lg-glass flex flex-col gap-[18px] rounded-[28px] bg-white/[0.06] p-[26px]">
      <div className="flex items-center justify-between">
        <span className="lg-glass-soft grid size-9 place-items-center rounded-xl bg-white/[0.09]">
          <Icon className="size-[17px]" />
        </span>
        <span className="text-[11px] font-semibold tracking-[1.6px] text-[#EBEBF5]/40">{tag}</span>
      </div>
      <h3 className="text-[23px] font-semibold tracking-[-0.5px]">{title}</h3>
      <p className="text-sm leading-[22px] text-[#EBEBF5]/65">{desc}</p>
      <div
        className={cn(
          "lg-glass-soft flex h-[206px] flex-col justify-between overflow-hidden rounded-[18px] bg-white/[0.04] p-3.5",
        )}
      >
        {children}
      </div>
    </article>
  );
}
