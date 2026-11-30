"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FileText, Link2, Search } from "lucide-react";

import { Pill, Td, Th, btnGhost, fieldCls } from "@/components/crm/primitives";
import { RowActions } from "@/components/crm/rowActions";
import { type Doc, type DocStatus } from "@/lib/crm/data";

export function DocsTable({ docs }: { docs: Doc[] }) {
  const [status, setStatus] = useState<"Semua" | DocStatus>("Semua");
  const [kind, setKind] = useState("Semua jenis");
  const [query, setQuery] = useState("");

  const filters: ("Semua" | DocStatus)[] = ["Semua", "Menunggu", "Ditandatangani", "Kedaluwarsa"];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs
      .filter((doc) => (status === "Semua" ? true : doc.status === status))
      .filter((doc) => (kind === "Semua jenis" ? true : doc.kind === kind))
      .filter(
        (doc) =>
          !q ||
          doc.title.toLowerCase().includes(q) ||
          doc.client.toLowerCase().includes(q) ||
          doc.number.toLowerCase().includes(q),
      );
  }, [docs, status, kind, query]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5">
          {filters.map((filter) => {
            const count =
              filter === "Semua" ? docs.length : docs.filter((doc) => doc.status === filter).length;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setStatus(filter)}
                aria-pressed={status === filter}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  status === filter ? "bg-white/[0.09] text-white" : "text-white/45 hover:text-white/75"
                }`}
              >
                {filter}
                <span className="text-[10px] text-white/30">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dokumen atau klien…"
              className={`${fieldCls} h-8 pl-8`}
            />
          </div>
          <select
            aria-label="Jenis dokumen"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className={`${fieldCls} h-8 w-auto pr-6`}
          >
            {["Semua jenis", "Perjanjian", "PRD request", "Berita acara", "Proposal"].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <button type="button" className={btnGhost}>
            Diperbarui ▾
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <Th className="pl-4">Dokumen</Th>
                <Th>Klien</Th>
                <Th>Penanda tangan</Th>
                <Th>Status</Th>
                <Th>Link</Th>
                <Th>Diperbarui</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((doc) => (
                <tr key={doc.id} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.03]">
                  <Td className="pl-4">
                    <Link href={`/dashboard/documents/${doc.id}`} className="flex items-center gap-2.5">
                      <span className="flex size-6 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03]">
                        <FileText className="size-3 text-white/40" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-white">{doc.title}</span>
                        <span className="block text-[10px] text-white/35">{doc.kind}</span>
                      </span>
                    </Link>
                  </Td>
                  <Td className="text-white/55">{doc.client}</Td>
                  <Td className="text-white/55">{doc.signer?.name}</Td>
                  <Td>
                    <Pill tone={doc.status === "Ditandatangani" ? "green" : doc.status === "Menunggu" ? "amber" : doc.status === "Kedaluwarsa" ? "red" : "gray"}>
                      {doc.status}
                    </Pill>
                  </Td>
                  <Td>
                    <span className="flex items-center gap-1 text-[10px] text-white/40">
                      <Link2 className="size-2.5" />
                      {doc.status === "Ditandatangani" && "selesai"}
                      {doc.status === "Menunggu" && "aktif s/d 5 Des"}
                      {doc.status === "Kedaluwarsa" && "kedaluwarsa 21 Nov"}
                      {doc.status === "Draf" && "belum ada link"}
                    </span>
                  </Td>
                  <Td className="text-white/40">{doc.updated}</Td>
                  <Td className="text-right">
                    <RowActions
                      detailHref={`/dashboard/documents/${doc.id}`}
                      deletePath={`/api/documents/${doc.id}`}
                      ariaLabel={`Aksi ${doc.number}`}
                    />
                  </Td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <Td colSpan={6} className="py-10 text-center text-white/35">
                    Tidak ada dokumen yang cocok.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10.5px] text-white/35">
          <span>
            Menampilkan {rows.length} dari {docs.length} dokumen
          </span>
          <span>Link otomatis kedaluwarsa setelah masa berlaku atau dicabut</span>
        </div>
      </div>
    </div>
  );
}
