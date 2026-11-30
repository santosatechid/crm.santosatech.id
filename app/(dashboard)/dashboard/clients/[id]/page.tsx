import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Mail,
  Phone,
  Plus,
  ReceiptText,
  StickyNote,
  UserPlus,
} from "lucide-react";

import {
  Dot,
  Initials,
  KV,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  Row,
  btnGhost,
  btnPrimary,
} from "@/components/crm/primitives";
import { CustomerNoteForm } from "@/components/crm/customerNoteForm";
import { idr, idrShort, invoiceTone, taskStatusLabel, taskTone } from "@/lib/crm/data";
import { getCustomerDetail, listInvoices, listTasks } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const { id } = await params;
  const client = await getCustomerDetail(workspace.clientId, id);
  if (!client) notFound();

  const [allInvoices, allTasks] = await Promise.all([
    listInvoices(workspace.clientId),
    listTasks(workspace.clientId),
  ]);
  const clientInvoices = allInvoices.filter((invoice) => invoice.clientId === client.id);
  const clientTasks = allTasks.filter((task) => task.clientId === client.id).slice(0, 5);
  const totalBilled = client.paid + client.outstanding;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-[13px] font-semibold text-white">
            {client.initials}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] leading-none font-semibold tracking-[-0.02em] text-white">
                {client.name}
              </h1>
              <Pill tone={client.status === "Aktif" ? "green" : client.status === "Prospek" ? "amber" : "gray"}>
                {client.status}
              </Pill>
            </div>
            <p className="mt-1.5 text-[11.5px] text-white/45">
              {client.industry} · klien sejak {client.since}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/tasks" className={btnGhost}>
            <Plus className="size-3.5" />
            Tambah tugas
          </Link>
          <Link href="/dashboard/invoices/new" className={btnPrimary}>
            <FileText className="size-3.5" />
            Buat invoice
          </Link>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Invoice terkait"
              hint={`${clientInvoices.length} invoice · ${idrShort(totalBilled)} ditagih`}
            />
            <div className="px-4">
              {clientInvoices.length === 0 ? (
                <p className="py-6 text-center text-[11px] text-white/30">Belum ada invoice.</p>
              ) : null}
              {clientInvoices.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/dashboard/invoices/${inv.id}`}
                  className="flex items-center justify-between gap-3 border-t border-white/[0.05] py-2.5 first:border-t-0"
                >
                  <span className="w-32 shrink-0 text-[11px] font-medium text-white/80">{inv.number}</span>
                  <span className="flex-1 text-[10.5px] text-white/35">Jatuh tempo {inv.dueDate}</span>
                  <span className="text-[11.5px] font-medium text-white">{idr(inv.total)}</span>
                  <Pill tone={invoiceTone(inv.status)}>{inv.status}</Pill>
                </Link>
              ))}
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-white/[0.06] px-4 py-2">
              <span className="text-[10.5px] text-white/35">Belum dibayar</span>
              <span className="text-[11.5px] font-semibold text-warning-strong">{idr(client.outstanding)}</span>
            </div>
          </Panel>

          <Panel>
            <PanelHead
              title="Catatan & timeline"
              action={<span className="rounded border border-white/[0.08] px-2 py-0.5 text-[10px] text-white/45">Semua aktivitas</span>}
            />
            <PanelBody className="pt-1">
              {[
                {
                  icon: CheckCircle2,
                  tone: "text-success",
                  title: `${client.contacts[0]?.name ?? "Klien"} menandatangani invoice terakhir`,
                  meta: "Tanda tangan · 2 jam lalu · oleh klien",
                },
                {
                  icon: ReceiptText,
                  tone: "text-info",
                  title: `Pembayaran diterima untuk ${clientInvoices[0]?.number ?? "invoice"}`,
                  meta: client.lastActivity,
                },
                ...client.notes.map((note) => ({
                  icon: StickyNote,
                  tone: "text-[#b4a7fe]",
                  title: note.text,
                  meta: `Catatan · ${note.at} · oleh ${note.by}`,
                })),
                {
                  icon: UserPlus,
                  tone: "text-warning",
                  title: "Kontak baru ditambahkan",
                  meta: "Kontak · 2 Nov 2026 · oleh Andi",
                },
              ].map((row, i) => (
                <div
                  key={`${row.title}-${i}`}
                  className="flex items-start gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0 first:pt-1"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded border border-white/[0.08] bg-white/[0.03]">
                    <row.icon className={`size-3 ${row.tone}`} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11.5px] text-white/80">{row.title}</p>
                    <p className="mt-0.5 text-[10px] text-white/35">{row.meta}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Info perusahaan" />
            <PanelBody className="space-y-2 py-3">
              <KV k="Industri" v={client.industry} />
              <KV k="NPWP" v="01.234.567.8-901.000" />
              <KV k="Alamat" v={client.address} />
              <KV k="Email" v={client.email} />
              <KV k="Telepon" v={client.phone} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Kontak PIC" hint={`${client.contacts.length} kontak`} />
            <PanelBody className="space-y-2 py-3">
              {client.contacts.map((contact) => (
                <div key={contact.email} className="flex items-center gap-2">
                  <Initials
                    text={contact.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                    className="size-7 rounded-full"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[11.5px] font-medium text-white">
                      {contact.name}
                      {contact.primary ? <span className="text-[9px] text-primary">Utama</span> : null}
                    </p>
                    <p className="truncate text-[9.5px] text-white/35">{contact.role}</p>
                  </div>
                  <span className="flex size-6 items-center justify-center rounded border border-white/[0.08] text-white/35">
                    <Phone className="size-3" />
                  </span>
                  <span className="flex size-6 items-center justify-center rounded border border-white/[0.08] text-white/35">
                    <Mail className="size-3" />
                  </span>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead
              title="Catatan internal"
              action={<span className="text-[10.5px] text-primary">Ubah</span>}
            />
            <PanelBody className="space-y-2 py-3">
              <p className="text-[11px] leading-relaxed text-white/55">
                Preferensi komunikasi lewat WhatsApp. Invoice maksimal 3 hari kerja. Semua invoice
                memakai PO nomor {client.initials}/PO/2026.
              </p>
              <p className="text-[9.5px] text-white/30">Ditambahkan oleh Andi · 10 Nov 2026</p>
            </PanelBody>
            <CustomerNoteForm customerId={client.id} />
          </Panel>

          <Panel>
            <PanelHead title="Tugas terkait" hint={`${client.openTasks} aktif`} />
            <PanelBody className="space-y-2 py-3">
              {clientTasks.length === 0 ? (
                <p className="text-[11px] text-white/30">Tidak ada tugas terbuka.</p>
              ) : (
                clientTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/dashboard/tasks/${task.id}`}
                    className="flex items-center gap-2"
                  >
                    <Dot tone={taskTone(task.status)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] text-white/75">{task.title}</span>
                      <span className="block text-[9.5px] text-white/30">{taskStatusLabel(task.status)}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-white/35">{task.due}</span>
                  </Link>
                ))
              )}
              <Row className="pt-2">
                <span className="text-[10px] text-white/35">Lihat semua tugas</span>
                <Link href="/dashboard/tasks?client=nusantara-studio" className="text-[10.5px] text-primary">
                  Tugas klien
                </Link>
              </Row>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
