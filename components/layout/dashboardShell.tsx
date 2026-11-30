"use client";

import { type ReactNode } from "react";

import { AppSidebar } from "@/components/layout/appSidebar";
import { CrmTopbar } from "@/components/layout/crmTopbar";

/**
 * The workspace frame: fixed rail on the left, topbar, then the page. The
 * dark-glass theme is scoped to `.crm` so the public screens stay light.
 */
export default function DashboardShell({
  children,
  workspaceName,
  userName,
  memberCount,
}: {
  children: ReactNode;
  workspaceName: string;
  userName: string;
  memberCount: number;
}) {
  return (
    <div className="crm crm-canvas flex min-h-svh">
      <AppSidebar workspaceName={workspaceName} userName={userName} memberCount={memberCount} />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <CrmTopbar workspaceName={workspaceName} />
        <main className="flex-1 px-4 py-5 md:px-5">{children}</main>
      </div>
    </div>
  );
}
