import Link from "next/link";
import { type ReactNode } from "react";

import { cn } from "@/lib/shadcn/utils";

const VARIANTS = {
  primary:
    "bg-[#0A84FF] text-white shadow-[0_10px_30px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2B95FF]",
  ghost: "lg-glass bg-white/[0.08] text-white hover:bg-white/[0.12]",
  plain: "text-white hover:text-white/80",
} as const;

const SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-12 px-6 text-[15px]",
  lg: "h-[54px] px-[26px] text-base",
  block: "h-12 w-full",
} as const;

/** Landing call-to-action. Renders a Next link, or an anchor when `href` is not a route. */
export function Cta({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
  children: ReactNode;
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition",
    VARIANTS[variant],
    SIZES[size],
    className,
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}
