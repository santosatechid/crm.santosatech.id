import Link from "next/link";
import { ChevronRight, Download, Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { Dot, PageHeader, Pill, btnGhost, btnPrimary } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { type InvoiceStatus, idr, idrShort } from "@/lib/crm/data";
import { listInvoices } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";
import { cn } from "@/lib/shadcn/utils";

const COLUMNS: { status: InvoiceStatus; tone: "gray" | "blue" | "amber" | "red" | "green" }[] = [
  { status: "Draft", tone: "gray" },
  { status: "Terkirim", tone: "blue" },
  { status: "Sebagian", tone: "amber" },
  { status: "Jatuh tempo", tone: "red" },
  { status: "Lunas", tone: "green" },
];

export const dynamic = "force-dynamic";

export default async function InvoiceBoardPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const invoices = await listInvoices(workspace.clientId);
  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.total - invoice.paid, 0),
    0,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Invoicing · Papan"
        title="Papan invoice"
        description={`${invoices.length} invoice · ${idrShort(outstanding)} belum dibayar.`}
        actions={
          <>
            <SegTabs
              items={[
                { label: "Daftar", href: "/dashboard/invoices" },
                { label: "Papan", href: "/dashboard/invoices/board" },
              ]}
            />
            <button type="button" className={btnGhost}>
              <Download className="size-3.5" />
              Ekspor
            </button>
            <Link href="/dashboard/invoices/new" className={btnPrimary}>
              <Plus className="size-3.5" />
              Buat invoice
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map((col) => {
          const cards = invoices.filter((inv) => inv.status === col.status);
          const total = cards.reduce((sum, inv) => sum + inv.total, 0);
          return (
            <div
              key={col.status}
              className="flex min-h-[420px] flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5"
            >
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white/80">
                  <Dot tone={col.tone} />
                  {col.status}
                  <span className="text-[10px] font-normal text-white/30">{cards.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9.5px] text-white/30">
                    {cards.length ? idrShort(total) : "—"}
                  </span>
                  <Plus className="size-3 text-white/25" />
                </div>
              </div>

              {cards.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/dashboard/invoices/${inv.id}`}
                  className="flex flex-col gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 transition-colors hover:border-white/[0.16] hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate text-[11.5px] font-medium text-white">
                        {inv.client}
                      </span>
                      <span className="block text-[9.5px] text-white/35">{inv.number}</span>
                    </span>
                    <span className="text-white/20">···</span>
                  </div>
                  <p className="text-[13px] font-semibold text-white">{idr(inv.total)}</p>
                  <div className="mt-0.5 flex items-center justify-between border-t border-white/[0.06] pt-1.5">
                    <span className="text-[9.5px] text-white/40">
                      {col.status === "Draft" && `Draft ${inv.issueDate}`}
                      {col.status === "Terkirim" && `jatuh tempo ${inv.dueDate}`}
                      {col.status === "Sebagian" && (
                        <span className="text-warning-strong">sisa {idrShort(inv.total - inv.paid)}</span>
                      )}
                      {col.status === "Jatuh tempo" && (
                        <span className="text-destructive-strong">lewat jatuh tempo</span>
                      )}
                      {col.status === "Lunas" && `lunas ${inv.dueDate}`}
                    </span>
                    <ChevronRight className="size-3 text-white/20" />
                  </div>
                </Link>
              ))}

              <button
                type="button"
                className={cn(
                  "mt-auto rounded-md border border-dashed border-white/[0.08] py-1.5 text-[10px] text-white/30",
                  "hover:border-white/[0.16] hover:text-white/50",
                )}
              >
                + Tambah
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/35">
        {(["Draft", "Terkirim", "Sebagian", "Jatuh tempo", "Lunas"] as InvoiceStatus[]).map((s) => (
          <Pill key={s} tone={s === "Lunas" ? "green" : s === "Sebagian" ? "amber" : s === "Jatuh tempo" ? "red" : s === "Terkirim" ? "blue" : "gray"}>
            {s}
          </Pill>
        ))}
        <span>· status berubah otomatis saat pembayaran dicatat atau jatuh tempo lewat.</span>
      </div>
    </div>
  );
}
