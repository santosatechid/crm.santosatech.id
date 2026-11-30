"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Pill, Td, Th, btnGhost, fieldCls } from "@/components/crm/primitives";
import { RowActions } from "@/components/crm/rowActions";
import { idr, invoiceTone, type Invoice, type InvoiceStatus } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

const FILTERS: ("Semua" | InvoiceStatus)[] = [
  "Semua",
  "Terkirim",
  "Sebagian",
  "Jatuh tempo",
  "Lunas",
  "Draft",
];

export function InvoicesTable({ invoices }: { invoices: Invoice[] }) {

  const [status, setStatus] = useState<(typeof FILTERS)[number]>("Semua");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recent" | "amount">("recent");

  const counts = useMemo(() => {
    const map: Record<string, number> = { Semua: invoices.length };
    for (const inv of invoices) map[inv.status] = (map[inv.status] ?? 0) + 1;
    return map;
  }, [invoices]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices
      .filter((inv) => (status === "Semua" ? true : inv.status === status))
      .filter(
        (inv) =>
          !q ||
          inv.number.toLowerCase().includes(q) ||
          inv.client.toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sort === "amount"
          ? b.total - a.total
          : b.number.localeCompare(a.number),
      );
  }, [invoices, status, query, sort]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatus(filter)}
              aria-pressed={status === filter}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                status === filter ? "bg-white/[0.09] text-white" : "text-white/45 hover:text-white/75",
              )}
            >
              {filter}
              <span className="text-[10px] text-white/30">{counts[filter] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari invoice atau klien…"
              className={cn(fieldCls, "h-8 pl-8")}
            />
          </div>
          <button type="button" className={btnGhost}>
            Filter
          </button>
          <select
            aria-label="Urutkan invoice"
            value={sort}
            onChange={(e) => setSort(e.target.value as "recent" | "amount")}
            className={cn(fieldCls, "h-8 w-auto pr-6")}
          >
            <option value="recent">Terbaru</option>
            <option value="amount">Jumlah</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse">
            <thead>
              <tr>
                <Th className="pl-4">No. invoice</Th>
                <Th>Klien</Th>
                <Th>Terbit</Th>
                <Th>Jatuh tempo</Th>
                <Th className="text-right">Jumlah</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((inv) => (
                <tr key={inv.id} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.03]">
                  <Td className="pl-4 font-medium text-white/85">{inv.number}</Td>
                  <Td>
                    <Link href={`/dashboard/clients/${inv.clientId}`} className="block font-medium text-white">
                      {inv.client}
                    </Link>
                  </Td>
                  <Td className="text-white/45">{inv.issueDate}</Td>
                  <Td className={inv.status === "Jatuh tempo" ? "text-destructive-strong" : "text-white/45"}>
                    {inv.dueDate}
                  </Td>
                  <Td className="text-right font-medium text-white">{idr(inv.total)}</Td>
                  <Td>
                    <Pill tone={invoiceTone(inv.status)}>{inv.status}</Pill>
                  </Td>
                  <Td className="text-right">
                    <RowActions
                      detailHref={`/dashboard/invoices/${inv.id}`}
                      deletePath={`/api/invoices/${inv.id}`}
                      ariaLabel={`Aksi ${inv.number}`}
                    />
                  </Td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <Td colSpan={7} className="py-10 text-center text-white/35">
                    Tidak ada invoice pada filter ini.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10.5px] text-white/35">
          <span>Menampilkan {rows.length} dari 56 invoice</span>
          <div className="flex items-center gap-1">
            {["‹", "1", "2", "3", "…", "6", "›"].map((p, i) => (
              <span
                key={`${p}-${i}`}
                className={cn(
                  "flex size-6 items-center justify-center rounded border border-white/[0.08]",
                  p === "1" ? "bg-white/[0.09] text-white" : "text-white/40",
                )}
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
