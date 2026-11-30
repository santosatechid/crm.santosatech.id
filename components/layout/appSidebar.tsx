"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronsUpDown, LogOut, Settings, User as UserIcon } from "lucide-react";
import { useState } from "react";

import { mainNav, otherNav } from "@/components/layout/navItems";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdownMenu";
import { cn } from "@/lib/shadcn/utils";
import { signOut, useSession } from "@/services/auth/authClients";

function NavRow({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof mainNav[number]["icon"];
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[12px] transition-colors",
        active
          ? "bg-white/[0.06] font-medium text-white"
          : "text-white/50 hover:bg-white/[0.04] hover:text-white/80",
      )}
    >
      <Icon className={cn("size-3.5", active ? "text-primary" : "text-white/40")} />
      <span className="truncate">{label}</span>
      {active ? <span className="absolute top-1.5 right-0 h-5 w-0.5 rounded-full bg-primary" /> : null}
    </Link>
  );
}

export function AppSidebar({
  workspaceName,
  memberCount,
}: {
  workspaceName: string;
  userName: string;
  memberCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [switcher, setSwitcher] = useState(false);

  const name = session?.user?.name ?? "Andi Rahmat";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const planLimit = 20;
  const usage = Math.min(Math.round((memberCount / planLimit) * 100), 100);

  return (
    <aside className="sticky top-0 hidden h-svh w-[240px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0a0a11] md:flex">
      <div className="flex items-center gap-2 px-4 py-4">
        <span className="flex size-[26px] items-center justify-center rounded-[9px] bg-primary text-[14px] font-bold text-white">
          S
        </span>
        <span className="text-[17px] font-semibold tracking-[-0.3px] text-white">santosa</span>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={() => setSwitcher((v) => !v)}
          aria-expanded={switcher}
          className="flex w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1.5 text-left hover:bg-white/[0.05]"
        >
          <span className="flex size-6 items-center justify-center rounded-md bg-white/[0.08] text-[10px] font-bold text-white/80">
            N
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[11.5px] font-semibold text-white">
              {workspaceName}
            </span>
            <span className="block truncate text-[9px] text-white/35">
              Workspace
            </span>
          </span>
          <ChevronDown
            className={cn("size-3 shrink-0 text-white/30 transition-transform", switcher && "rotate-180")}
          />
        </button>
        {switcher ? (
          <div className="mt-1 rounded-lg border border-white/[0.08] bg-[#14141c] p-1 text-[11px]">
            <p className="px-2 py-1 text-white/40">Workspace aktif</p>
            <p className="rounded px-2 py-1 font-medium text-white">{workspaceName}</p>
            <Link
              href="/dashboard/settings"
              className="flex items-center gap-1.5 rounded px-2 py-1 text-white/55 hover:bg-white/[0.06] hover:text-white"
            >
              <ChevronsUpDown className="size-3" />
              Kelola workspace
            </Link>
          </div>
        ) : null}
      </div>

      <nav className="mt-4 flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
        <p className="mb-1 px-2.5 text-[9px] font-medium tracking-[0.14em] text-white/25 uppercase">
          Utama
        </p>
        {mainNav.map((item) => (
          <NavRow key={item.href} {...item} active={isActive(item.href)} />
        ))}

        <p className="mt-4 mb-1 px-2.5 text-[9px] font-medium tracking-[0.14em] text-white/25 uppercase">
          Lainnya
        </p>
        {otherNav.map((item) => (
          <NavRow key={item.href} {...item} active={isActive(item.href)} />
        ))}
      </nav>

      <div className="mx-3 mb-3 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-white/70">Workspace</span>
          <span className="text-white/40">
            {memberCount} / {planLimit} pengguna
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full rounded-full bg-primary" style={{ width: `${usage}%` }} />
        </div>
      </div>

      <div className="mx-3 mb-3 flex items-center gap-2 rounded-lg px-1.5 py-1.5">
        <span className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-[10px] font-semibold text-white">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-medium text-white">{name}</p>
          <p className="truncate text-[9.5px] text-white/35">Owner</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Menu akun"
            className="flex size-6 items-center justify-center rounded text-white/40 hover:bg-white/[0.06] hover:text-white"
          >
            <span className="text-[13px] leading-none">···</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>{session?.user?.email ?? "andi@santosa.id"}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <UserIcon className="size-3.5" />
                Profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings className="size-3.5" />
                Pengaturan
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                await signOut();
                router.push("/auth");
              }}
            >
              <LogOut className="size-3.5" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
