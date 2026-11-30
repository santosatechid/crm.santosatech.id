"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Initials, Pill, Td, Th, btnGhost, fieldCls } from "@/components/crm/primitives";
import { RowActions } from "@/components/crm/rowActions";
import { idrShort, type Client } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

const STATUS_TONE: Record<Client["status"], "green" | "amber" | "gray"> = {
  Aktif: "green",
  Prospek: "amber",
  "Tidak aktif": "gray",
};

type Sort = "recent" | "name" | "billing";

/** Search, status chips, and sort for the client table — all local state. */
export function ClientsTable({ clients }: { clients: Client[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Semua");
  const [sort, setSort] = useState<Sort>("recent");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = clients.filter((c) => {
      const inStatus = status === "Semua" || c.status === status;
      const inQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.contacts.some((p) => p.name.toLowerCase().includes(q));
      return inStatus && inQuery;
    });
    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "billing") return b.outstanding - a.outstanding;
      return a.lastActivity.localeCompare(b.lastActivity);
    });
  }, [clients, query, status, sort]);

  const clientGroups = [
    { label: "Semua", value: clients.length },
    { label: "Aktif", value: clients.filter((client) => client.status === "Aktif").length },
    { label: "Prospek", value: clients.filter((client) => client.status === "Prospek").length },
    { label: "Tidak aktif", value: clients.filter((client) => client.status === "Tidak aktif").length },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5">
          {clientGroups.map((group) => (
            <button
              key={group.label}
              type="button"
              onClick={() => setStatus(group.label)}
              aria-pressed={status === group.label}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                status === group.label
                  ? "bg-white/[0.09] text-white"
                  : "text-white/45 hover:text-white/75",
              )}
            >
              {group.label}
              <span className="text-[10px] text-white/30">{group.value}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama klien atau kontak…"
              className={cn(fieldCls, "h-8 pl-8")}
            />
          </div>
          <button type="button" className={btnGhost}>
            Filter
          </button>
          <select
            aria-label="Urutkan"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className={cn(fieldCls, "h-8 w-auto pr-6")}
          >
            <option value="recent">Terakhir aktif</option>
            <option value="name">Nama A–Z</option>
            <option value="billing">Tagihan tertinggi</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr>
                <Th className="pl-4">Klien</Th>
                <Th>Kontak</Th>
                <Th className="text-right">Tagihan</Th>
                <Th className="text-center">Tugas</Th>
                <Th>Status</Th>
                <Th>Terakhir aktif</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((client) => (
                <tr
                  key={client.id}
                  className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.03]"
                >
                  <Td className="pl-4">
                    <Link href={`/dashboard/clients/${client.id}`} className="flex items-center gap-2.5">
                      <Initials text={client.initials} className="rounded-md" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-white">{client.name}</span>
                        <span className="block text-[10px] text-white/35">
                          {client.industry} · sejak {client.since}
                        </span>
                      </span>
                    </Link>
                  </Td>
                  <Td>
                    <span className="block text-white/70">{client.contacts[0]?.name}</span>
                    <span className="block text-[10px] text-white/35">{client.contacts[0]?.phone}</span>
                  </Td>
                  <Td className="text-right font-medium text-white/85">
                    {client.outstanding > 0 ? idrShort(client.outstanding) : "—"}
                  </Td>
                  <Td className="text-center text-white/55">{client.openTasks}</Td>
                  <Td>
                    <Pill tone={STATUS_TONE[client.status]}>{client.status}</Pill>
                  </Td>
                  <Td className="text-white/45">{client.lastActivity}</Td>
                  <Td className="text-right">
                    <RowActions
                      detailHref={`/dashboard/clients/${client.id}`}
                      editHref={`/dashboard/clients/${client.id}`}
                      deletePath={`/api/customers/${client.id}`}
                      ariaLabel={`Aksi ${client.name}`}
                    />
                  </Td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <Td colSpan={7} className="py-10 text-center text-white/35">
                    Tidak ada klien yang cocok.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10.5px] text-white/35">
          <span>
            Menampilkan {rows.length} dari 128 klien
          </span>
          <div className="flex items-center gap-1">
            {["‹", "1", "2", "3", "…", "12", "›"].map((p, i) => (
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
