import Link from "next/link";

import { cn } from "@/lib/shadcn/utils";

/** Wordmark + blue glyph used by the nav and footer. */
export function Brand({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-[9px]", className)} aria-label="Santosa">
      <span className="grid size-[26px] shrink-0 place-items-center rounded-[9px] bg-[#0A84FF] text-[15px] font-bold">
        S
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.3px]">santosa</span>
    </Link>
  );
}
