import { type ReactNode } from "react";

import { cn } from "@/lib/shadcn/utils";

/** Frosted panel: the landing's one border/shadow/blur recipe. */
export function GlassPanel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("lg-glass", className)}>{children}</div>;
}

/** Softer inner surface used inside a glass panel (chips, previews). */
export function GlassSoft({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("lg-glass-soft", className)}>{children}</div>;
}

/** Pill-shaped glass chip: badges, search fields, nav shell. */
export function GlassPill({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <span className={cn("lg-glass inline-flex items-center rounded-full", className)}>{children}</span>;
}

/** Top hairline divider used to separate list rows. */
export function Hairline({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cn("lg-hairline", className)}>{children}</div>;
}
