"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Pill } from "@/components/crm/primitives";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban";
import { crmRequest } from "@/lib/crm/client";
import { type Invoice, type InvoiceStatus, idr, idrShort, invoiceTone } from "@/lib/crm/data";
import { invoiceMoveHint } from "@/lib/crm/invoiceStatus";
import { cn } from "@/lib/shadcn/utils";

const COLUMNS: { status: InvoiceStatus; title: string; dot: string }[] = [
  { status: "Draft", title: "Draft", dot: "bg-white/35" },
  { status: "Terkirim", title: "Terkirim", dot: "bg-info" },
  { status: "Sebagian", title: "Sebagian", dot: "bg-warning" },
  { status: "Jatuh tempo", title: "Jatuh tempo", dot: "bg-destructive" },
  { status: "Lunas", title: "Lunas", dot: "bg-success" },
  { status: "Dibatalkan", title: "Dibatalkan", dot: "bg-white/20" },
];

type Columns = Record<string, Invoice[]>;

function groupInvoices(invoices: Invoice[]): Columns {
  return Object.fromEntries(
    COLUMNS.map((column) => [
      column.status,
      invoices.filter((invoice) => invoice.status === column.status),
    ]),
  );
}

/**
 * Invoice pipeline board. Cards move between manual states only — `Sebagian`,
 * `Lunas`, and `Jatuh tempo` are computed from payments and the due date, so
 * the drop is rejected with the reason instead of silently breaking totals.
 */
export function InvoiceBoard({ initial }: { initial: Invoice[] }) {
  const router = useRouter();
  const [columns, setColumns] = useState<Columns>(() => groupInvoices(initial));
  // dnd-kit adds roles/ARIA after mount; render on the client only so the
  // server HTML and the first client paint match.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setColumns(groupInvoices(initial)), [initial]);

  if (!mounted) {
    return (
      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((column) => (
          <div
            key={column.status}
            className="min-h-[420px] rounded-xl border border-white/[0.07] bg-white/[0.02]"
          />
        ))}
      </div>
    );
  }

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemValue={(invoice) => invoice.id}
      restoreOnCancel
      onValueCommit={async (next, meta) => {
        if (meta.kind !== "item") return;
        const id = String(meta.event.active.id);
        const invoice = Object.values(columns)
          .flat()
          .find((item) => item.id === id);
        const target = meta.overContainer as InvoiceStatus;
        if (!invoice) return;

        const hint = invoiceMoveHint(invoice.status, target);
        if (hint) {
          setColumns(groupInvoices(initial));
          toast.error(hint);
          return;
        }

        try {
          await crmRequest(`/api/invoices/${id}`, "PATCH", { status: target });
          toast.success(
            target === "Terkirim" ? "Invoice ditandai terkirim." : "Invoice dibatalkan.",
          );
          router.refresh();
        } catch (error) {
          setColumns(groupInvoices(initial));
          toast.error(error instanceof Error ? error.message : "Gagal memindahkan invoice.");
        }
      }}
    >
      <KanbanBoard className="gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((col) => {
          const items = columns[col.status] ?? [];
          const total = items.reduce((sum, invoice) => sum + invoice.total, 0);
          return (
            <KanbanColumn
              key={col.status}
              value={col.status}
              className="min-h-[420px] gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white/80">
                  <span className={cn("size-1.5 rounded-full", col.dot)} />
                  {col.title}
                  <span className="rounded bg-white/[0.06] px-1.5 text-[10px] font-normal text-white/45">
                    {items.length}
                  </span>
                </div>
                <span className="text-[9.5px] text-white/30">
                  {items.length ? idrShort(total) : "—"}
                </span>
              </div>

              <KanbanColumnContent value={col.status} className="min-h-[360px] gap-2">
                {items.map((invoice) => (
                  <KanbanItem key={invoice.id} value={invoice.id}>
                    <KanbanItemHandle>
                      <InvoiceCard invoice={invoice} />
                    </KanbanItemHandle>
                  </KanbanItem>
                ))}
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-white/[0.08] px-2 py-6 text-center text-[10.5px] text-white/25">
                    Tarik kartu ke sini
                  </p>
                ) : null}
              </KanbanColumnContent>
            </KanbanColumn>
          );
        })}
      </KanbanBoard>

      <KanbanOverlay>
        {({ value, variant }) => {
          if (variant !== "item") return null;
          const invoice = Object.values(columns)
            .flat()
            .find((item) => item.id === String(value));
          return invoice ? (
            <div className="w-[260px] rotate-2 opacity-95">
              <InvoiceCard invoice={invoice} />
            </div>
          ) : null;
        }}
      </KanbanOverlay>
    </Kanban>
  );
}

function InvoiceCard({ invoice }: { invoice: Invoice }) {
  const remaining = Math.max(invoice.total - invoice.paid, 0);

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] p-2.5 transition-colors hover:border-white/[0.16] hover:bg-white/[0.06]">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/dashboard/invoices/${invoice.id}`}
          className="min-w-0 text-[11.5px] leading-snug font-medium text-white hover:underline"
        >
          <span className="block truncate">{invoice.client}</span>
          <span className="block text-[9.5px] font-normal text-white/35">{invoice.number}</span>
        </Link>
        <Pill tone={invoiceTone(invoice.status)} dot={false}>
          {invoice.status}
        </Pill>
      </div>

      <p className="text-[13px] font-semibold text-white">{idr(invoice.total)}</p>

      <div className="flex items-center justify-between border-t border-white/[0.06] pt-1.5 text-[9.5px]">
        <span className="text-white/40">Jatuh tempo {invoice.dueDate}</span>
        {invoice.paid > 0 && remaining > 0 ? (
          <span className="text-warning-strong">sisa {idrShort(remaining)}</span>
        ) : invoice.paid > 0 ? (
          <span className="text-success-strong">lunas</span>
        ) : null}
      </div>
    </div>
  );
}
