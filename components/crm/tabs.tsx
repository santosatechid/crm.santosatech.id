"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/shadcn/utils";

/**
 * Pill tabs that navigate. Active state is the longest matching href, so
 * `/tugas/papan` does not light `/tugas` as well.
 */
export function SegTabs({
  items,
  className,
}: {
  items: { label: string; href: string }[];
  className?: string;
}) {
  const pathname = usePathname();
  const activeHref = items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.href === activeHref;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
              active
                ? "bg-white/[0.09] text-white"
                : "text-white/45 hover:bg-white/[0.04] hover:text-white/75",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
