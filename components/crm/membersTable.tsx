"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import { Initials, Pill, Td, Th, fieldCls } from "@/components/crm/primitives";
import { RowActions } from "@/components/crm/rowActions";
import { type Member } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

export function MembersTable({ members }: { members: Member[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = members.filter(
    (member) =>
      !q ||
      member.name.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari anggota…"
          className={cn(fieldCls, "h-8 pl-8")}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr>
              <Th>Anggota</Th>
              <Th>Peran</Th>
              <Th>Status</Th>
              <Th>Terakhir aktif</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map((member) => (
              <tr key={member.email} className="border-t border-white/[0.05]">
                <Td>
                  <span className="flex items-center gap-2.5">
                    <Initials text={member.initials} className="size-6 rounded-full text-[9px]" />
                    <span>
                      <span className="block font-medium text-white/85">{member.name}</span>
                      <span className="block text-[10px] text-white/35">{member.email}</span>
                    </span>
                  </span>
                </Td>
                <Td>
                  <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-white/55">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {member.role}
                  </span>
                </Td>
                <Td>
                  <Pill
                    tone={
                      member.status === "Aktif" ? "green" : member.status === "Menunggu" ? "amber" : "gray"
                    }
                  >
                    {member.status}
                  </Pill>
                </Td>
                <Td className="text-white/40">{member.lastActive}</Td>
                <Td className="text-right">
                  <RowActions
                    deletePath={`/api/workspace/members/${member.id}`}
                    ariaLabel={`Aksi ${member.name}`}
                  />
                </Td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <Td colSpan={5} className="py-8 text-center text-white/35">
                  Tidak ada anggota yang cocok.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-[10.5px] text-white/35">
        <span>8 dari 20 pengguna terpakai</span>
        <span className="text-primary">Kirim undangan baru</span>
      </div>
    </div>
  );
}
