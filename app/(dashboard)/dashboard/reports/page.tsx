import { Download } from "lucide-react";
import { redirect } from "next/navigation";

import {
  Initials,
  KpiCard,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  RevenueBars,
  Segmented,
  Td,
  Th,
  btnGhost,
} from "@/components/crm/primitives";
import { idrShort } from "@/lib/crm/data";
import { listCustomers, listInvoices, listMembers, monthlyRevenue } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const [clients, invoices, members, revenue] = await Promise.all([
    listCustomers(workspace.clientId),
    listInvoices(workspace.clientId),
    listMembers(workspace.clientId),
    monthlyRevenue(workspace.clientId),
  ]);

  const topClients = [...clients].sort((a, b) => b.paid - a.paid).slice(0, 5);
  const received = invoices.reduce((sum, invoice) => sum + invoice.paid, 0);
  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.total - invoice.paid, 0),
    0,
  );
  const paidCount = invoices.filter((invoice) => invoice.status === "Lunas").length;
  const paidRate = invoices.length ? Math.round((paidCount / invoices.length) * 100) : 0;
  const invoiceStatusBreakdown = [
    { label: "Lunas", tone: "green" as const, count: paidCount, value: invoices.filter((i) => i.status === "Lunas").reduce((s, i) => s + i.total, 0) },
    { label: "Terkirim", tone: "blue" as const, count: invoices.filter((i) => i.status === "Terkirim").length, value: invoices.filter((i) => i.status === "Terkirim").reduce((s, i) => s + i.total, 0) },
    { label: "Sebagian", tone: "amber" as const, count: invoices.filter((i) => i.status === "Sebagian").length, value: invoices.filter((i) => i.status === "Sebagian").reduce((s, i) => s + i.total, 0) },
    { label: "Jatuh tempo", tone: "red" as const, count: invoices.filter((i) => i.status === "Jatuh tempo").length, value: invoices.filter((i) => i.status === "Jatuh tempo").reduce((s, i) => s + i.total, 0) },
    { label: "Draft", tone: "gray" as const, count: invoices.filter((i) => i.status === "Draft").length, value: invoices.filter((i) => i.status === "Draft").reduce((s, i) => s + i.total, 0) },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Laporan · Owner"
        title="Laporan"
        description={`Ringkasan workspace ${workspace.name} · ${new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date())}.`}
        actions={
          <>
            <Segmented
              items={[{ label: "Bulan ini", active: true }, { label: "Kuartal" }, { label: "Tahun" }]}
            />
            <button type="button" className={btnGhost}>
              <Download className="size-3.5" />
              Ekspor
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard label="Pendapatan diterima" value={idrShort(received)} note={`${paidCount} invoice lunas`} noteTone="green" />
        <KpiCard label="Piutang berjalan" value={idrShort(outstanding)} note={`${invoices.length - paidCount} invoice terbuka`} noteTone="amber" />
        <KpiCard label="Rata-rata pembayaran" value="14 hari" note="target 21 hari" noteTone="green" />
        <KpiCard label="Tingkat pelunasan" value={`${paidRate}%`} note={`${paidCount} dari ${invoices.length} invoice`} />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Pendapatan diterima"
              hint="6 bulan terakhir · Rp 243,6 jt total"
              action={
                <span className="flex items-center gap-2 text-[9.5px] text-white/35">
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-primary" />
                    2026
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-white/20" />
                    2025
                  </span>
                </span>
              }
            />
            <PanelBody className="py-4">
              <RevenueBars data={revenue} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Ringkasan anggota" hint="November 2026" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse">
                <thead>
                  <tr>
                    <Th className="pl-4">Anggota</Th>
                    <Th>Peran</Th>
                    <Th className="text-right">Tugas selesai</Th>
                    <Th className="text-right">Invoice</Th>
                    <Th className="pr-4 text-right">Nilai ditagih</Th>
                  </tr>
                </thead>
                <tbody>
                  {members.slice(0, 4).map((member) => (
                    <tr key={member.email} className="border-t border-white/[0.05]">
                      <Td className="pl-4">
                        <span className="flex items-center gap-2">
                          <Initials text={member.initials} className="size-6 rounded-full text-[9px]" />
                          <span className="font-medium text-white/85">{member.name}</span>
                        </span>
                      </Td>
                      <Td className="text-white/45">{member.role}</Td>
                      <Td className="text-right text-white/70">{member.tasksDone}</Td>
                      <Td className="text-right text-white/70">{member.invoices}</Td>
                      <Td className="pr-4 text-right font-medium text-white">
                        {member.collected.toLocaleString("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          maximumFractionDigits: 0,
                        }).replace("Rp", "Rp ").replace(/,00$/, "")}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Komposisi status" hint="56 invoice" />
            <PanelBody className="space-y-2.5 py-3">
              {invoiceStatusBreakdown.map((status) => (
                <div key={status.label}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="flex items-center gap-1.5 text-white/60">
                      <span
                        className={`size-1.5 rounded-full ${
                          status.tone === "green"
                            ? "bg-success"
                            : status.tone === "amber"
                              ? "bg-warning"
                              : status.tone === "red"
                                ? "bg-destructive"
                                : "bg-info"
                        }`}
                      />
                      {status.label}
                    </span>
                    <span className="text-white/45">
                      {status.count} invoice ·{" "}
                      <span className="font-medium text-white/70">
                        {(status.value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full ${
                        status.tone === "green"
                          ? "bg-success"
                          : status.tone === "amber"
                            ? "bg-warning"
                            : status.tone === "red"
                              ? "bg-destructive"
                              : "bg-info"
                      }`}
                      style={{ width: `${(status.count / 56) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10.5px]">
                <span className="text-white/35">Rata-rata waktu bayar</span>
                <span className="font-semibold text-success-strong">14 hari</span>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Klien teratas" hint="nilai ditagih" />
            <PanelBody className="space-y-2 py-3">
              {topClients.map((client, index) => (
                <div key={client.id} className="flex items-center gap-2">
                  <span className="w-3 text-[10px] text-white/30">{index + 1}</span>
                  <Initials text={client.initials} className="size-6 rounded-full text-[9px]" />
                  <span className="flex-1 truncate text-[11px] text-white/75">{client.name}</span>
                  <span className="text-[11px] font-medium text-white">
                    {((client.paid + client.outstanding) / 1_000_000).toLocaleString("id-ID", {
                      maximumFractionDigits: 1,
                    })}{" "}
                    jt
                  </span>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Pembayaran terakhir" hint="4 transaksi" />
            <PanelBody className="space-y-2 py-3">
              {[
                ["26 Nov", "INV-2026-0148", "Rp 31,5 jt"],
                ["24 Nov", "INV-2026-0145", "Rp 5,2 jt"],
                ["20 Nov", "INV-2026-0146", "Rp 4,0 jt"],
                ["18 Nov", "INV-2026-0144", "Rp 31,0 jt"],
              ].map(([date, number, amount]) => (
                <div key={number} className="flex items-center gap-2 text-[10.5px]">
                  <span className="w-10 text-white/30">{date}</span>
                  <span className="flex-1 text-white/60">{number}</span>
                  <span className="font-medium text-white">{amount}</span>
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
