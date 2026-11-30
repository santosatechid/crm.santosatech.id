import { type ReactNode } from "react";

import { cn } from "@/lib/shadcn/utils";

/** Page-width wrapper every landing section shares. */
export function Section({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto w-full max-w-[1440px] px-5 pt-20 md:px-10 lg:px-[120px] lg:pt-[110px]",
        id && "scroll-mt-8",
        className,
      )}
    >
      {children}
    </section>
  );
}
