import { type ReactNode } from "react";

import { cn } from "@/lib/shadcn/utils";

/** Icon + title + detail row with a top hairline, used by problems/gains/features. */
export function IconRow({
  icon,
  title,
  detail,
  mutedTitle = false,
  className,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  mutedTitle?: boolean;
  className?: string;
}) {
  return (
    <li className={cn("lg-hairline flex gap-[13px] py-[15px]", className)}>
      {icon}
      <div className="min-w-0">
        <p
          className={cn(
            "text-[15px] font-medium",
            mutedTitle ? "text-[#EBEBF5]/65" : "text-white",
          )}
        >
          {title}
        </p>
        <p className="mt-1 text-[13px] leading-[19px] text-[#EBEBF5]/35">{detail}</p>
      </div>
    </li>
  );
}
