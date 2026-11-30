"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Bell, Search } from "lucide-react";

import { allNav, pageLabels } from "@/components/layout/navItems";
import { cn } from "@/lib/shadcn/utils";

/**
 * The workspace topbar: where you are, and the two global controls. The search
 * field is honest about being a placeholder until the search API lands; its
 * ⌘K binding focuses it.
 */
export function CrmTopbar({ workspaceName }: { workspaceName: string }) {
  const pathname = usePathname();
  const input = useRef<HTMLInputElement>(null);
  const label =
    pageLabels.find((p) => pathname === p.prefix || pathname.startsWith(`${p.prefix}/`))?.label ??
    "Dashboard";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-4 md:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden size-[26px] items-center justify-center rounded-[9px] bg-primary text-[14px] font-bold text-white md:hidden" />
          <span className="truncate text-[13px] font-semibold text-white">{label}</span>
          <span className="hidden text-[12px] text-white/30 sm:inline">·</span>
          <span className="hidden truncate text-[12px] text-white/40 sm:inline">{workspaceName}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden w-[264px] items-center sm:flex">
            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-white/30" />
            <input
              ref={input}
              placeholder="Cari klien, invoice, tugas…"
              className="h-8 w-full rounded-lg border border-white/[0.09] bg-white/[0.04] pr-10 pl-8 text-[11.5px] text-white placeholder:text-white/30 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            />
            <kbd className="pointer-events-none absolute right-2 rounded border border-white/[0.1] bg-white/[0.06] px-1 py-0.5 text-[9.5px] text-white/40">
              ⌘K
            </kbd>
          </div>
          <button
            type="button"
            aria-label="Notifikasi"
            className="relative flex size-8 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.04] text-white/60 hover:text-white"
          >
            <Bell className="size-3.5" />
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive" />
          </button>
        </div>
      </header>

      {/* Mobile: the sidebar is hidden, so the same destinations scroll here. */}
      <nav className="flex gap-1 overflow-x-auto border-b border-white/[0.06] px-3 py-2 md:hidden">
        {allNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[11px] whitespace-nowrap",
                active ? "bg-primary/15 text-white" : "text-white/45",
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
