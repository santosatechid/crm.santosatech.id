"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Pill, Td, Th, fieldCls } from "@/components/crm/primitives";
import { cn } from "@/lib/shadcn/utils";

export type LogRow = {
  id: string;
  actor: string;
  action: string;
  target: string;
  status: number;
  createdAt: string;
};

const ACTION_LABEL: Record<string, string> = {
  POST: "Buat",
  PUT: "Ubah",
  PATCH: "Ubah",
  DELETE: "Hapus",
};

const TARGET_LABEL: Record<string, string> = {
  "/api/customers": "Klien",
  "/api/invoices": "Invoice",
  "/api/tasks": "Tugas",
  "/api/documents": "Dokumen",
  "/api/workspace": "Pengaturan workspace",
  "/api/workspace/invites": "Undangan anggota",
};

function targetLabel(path: string): string {
  for (const [prefix, label] of Object.entries(TARGET_LABEL)) {
    if (path.startsWith(prefix)) return label;
  }
  return path;
}

function tone(status: number): "green" | "amber" | "red" | "gray" {
  if (status >= 200 && status < 300) return "green";
  if (status >= 400 && status < 500) return "amber";
  if (status >= 500) return "red";
  return "gray";
}

/** Append-only audit feed for every authenticated mutation in the workspace. */
export function ActivityLogTable({ logs }: { logs: LogRow[] }) {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter(
      (log) =>
        !q ||
        log.actor.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        ACTION_LABEL[log.action]?.toLowerCase().includes(q),
    );
  }, [logs, query]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari log…"
          className={cn(fieldCls, "h-8 pl-8")}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <Th className="pl-4">Waktu</Th>
                <Th>Aktor</Th>
                <Th>Aksi</Th>
                <Th>Target</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((log) => (
                <tr key={log.id} className="border-t border-white/[0.05] hover:bg-white/[0.03]">
                  <Td className="pl-4 text-white/55">{log.createdAt}</Td>
                  <Td className="text-white/80">{log.actor}</Td>
                  <Td>
                    <Pill tone={log.action === "DELETE" ? "red" : "blue"}>
                      {ACTION_LABEL[log.action] ?? log.action}
                    </Pill>
                  </Td>
                  <Td className="font-medium text-white/80">{targetLabel(log.target)}</Td>
                  <Td>
                    <Pill tone={tone(log.status)}>{log.status}</Pill>
                  </Td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <Td colSpan={5} className="py-10 text-center text-white/35">
                    Belum ada aktivitas tercatat.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-[9.5px] text-white/30">
        Log bersifat append-only: tercatat otomatis di setiap perubahan API dan tidak dapat diubah
        atau dihapus dari aplikasi.
      </p>
    </div>
  );
}
