import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { redirect } from "next/navigation";

import {
  Dot,
  Initials,
  KpiCard,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  Row,
  Segmented,
  Td,
  Th,
  btnPrimary,
} from "@/components/crm/primitives";
import { idr, idrShort, invoiceTone, priorityTone, taskStatusLabel, taskTone } from "@/lib/crm/data";
import { listCustomers, listInvoices, listTasks, taskCounts } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const [invoices, tasks, customers, counts] = await Promise.all([
    listInvoices(workspace.clientId),
    listTasks(workspace.clientId),
    listCustomers(workspace.clientId),
    taskCounts(workspace.clientId),
  ]);

  const received = invoices.reduce((sum, invoice) => sum + invoice.paid, 0);
  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.total - invoice.paid, 0),
    0,
  );
  const dueThisWeek = invoices.filter((invoice) => invoice.status === "Jatuh tempo");
  const recentInvoices = invoices.slice(0, 5);
  const myTasks = tasks.filter((task) => task.status !== "done").slice(0, 6);
  const activities = [
    ...invoices.slice(0, 2).map((invoice) => ({
      title: `${invoice.number} · ${invoice.status}`,
      meta: `${invoice.client} · ${invoice.issueDate}`,
      tone: invoiceTone(invoice.status),
    })),
    ...tasks.slice(0, 3).map((task) => ({
      title: `Tugas “${task.title}” · ${taskStatusLabel(task.status)}`,
      meta: `${task.client} · ${task.due}`,
      tone: taskTone(task.status),
    })),
  ];
  const statusBreakdown = [
    { label: "Lunas", tone: "green" as const, count: invoices.filter((i) => i.status === "Lunas").length, value: invoices.filter((i) => i.status === "Lunas").reduce((s, i) => s + i.total, 0) },
    { label: "Terkirim", tone: "blue" as const, count: invoices.filter((i) => i.status === "Terkirim").length, value: invoices.filter((i) => i.status === "Terkirim").reduce((s, i) => s + i.total, 0) },
    { label: "Sebagian", tone: "amber" as const, count: invoices.filter((i) => i.status === "Sebagian").length, value: invoices.filter((i) => i.status === "Sebagian").reduce((s, i) => s + i.total, 0) },
    { label: "Jatuh tempo", tone: "red" as const, count: dueThisWeek.length, value: dueThisWeek.reduce((s, i) => s + i.total, 0) },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())}
        title={`Selamat datang, ${workspace.name}`}
        description={`${dueThisWeek.length} invoice jatuh tempo · ${idrShort(outstanding)} perlu ditindaklanjuti.`}
        actions={
          <>
            <Segmented items={[{ label: "Bulan ini", active: true }, { label: "Bulan lalu" }, { label: "Kuartal" }]} />
            <Link href="/dashboard/invoices/new" className={btnPrimary}>
              <Plus className="size-3.5" />
              Buat invoice
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard label="Klien aktif" value={String(customers.filter((customer) => customer.status === "Aktif").length)} note={`${customers.length} total klien`} />
        <KpiCard label="Belum dibayar" value={idrShort(outstanding)} note={`${invoices.filter((invoice) => invoice.status !== "Lunas").length} invoice`} />
        <KpiCard label="Jatuh tempo" value={`${dueThisWeek.length} invoice`} note={idrShort(dueThisWeek.reduce((s, i) => s + i.total, 0))} noteTone="amber" />
        <KpiCard label="Diterima" value={idrShort(received)} note={`${counts.done} tugas selesai`} noteTone="green" />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Invoice terbaru"
              action={
                <Link href="/dashboard/invoices" className="flex items-center gap-1 text-[10.5px] text-primary">
                  Semua invoice
                  <ArrowRight className="size-3" />
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse">
                <thead>
                  <tr>
                    <Th className="pl-4">Klien</Th>
                    <Th>Nomor</Th>
                    <Th className="text-right">Nilai</Th>
                    <Th className="pr-4 text-right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-t border-white/[0.05]">
                      <Td className="pl-4 font-medium text-white/85">{invoice.client}</Td>
                      <Td>
                        <Link href={`/dashboard/invoices/${invoice.id}`} className="text-white/55 hover:text-white">
                          {invoice.number}
                        </Link>
                      </Td>
                      <Td className="text-right text-white/70">{idr(invoice.total)}</Td>
                      <Td className="pr-4 text-right">
                        <Pill tone={invoiceTone(invoice.status)}>{invoice.status}</Pill>
                      </Td>
                    </tr>
                  ))}
                  {recentInvoices.length === 0 ? (
                    <tr>
                      <Td className="py-6 text-center text-white/30" colSpan={4}>
                        Belum ada invoice.
                      </Td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel>
            <PanelHead
              title="Tugas aktif"
              hint={`${counts.active} tugas`}
              action={
                <Link href="/dashboard/tasks" className="flex items-center gap-1 text-[10.5px] text-primary">
                  Papan tugas
                  <ArrowRight className="size-3" />
                </Link>
              }
            />
            <PanelBody className="space-y-0 py-1">
              {myTasks.map((task) => (
                <Row key={task.id} className="py-2.5">
                  <span className="flex min-w-0 items-center gap-2">
                    <Initials text={task.assigneeInitials || "—"} className="size-5 rounded-full text-[8px]" />
                    <span className="min-w-0">
                      <span className="block truncate text-[11.5px] font-medium text-white/85">{task.title}</span>
                      <span className="block truncate text-[10px] text-white/35">
                        {task.client} · {task.due || "tanpa tenggat"}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Pill tone={priorityTone(task.priority)} dot={false}>
                      {task.priority}
                    </Pill>
                    <Pill tone={taskTone(task.status)}>{taskStatusLabel(task.status)}</Pill>
                  </span>
                </Row>
              ))}
              {myTasks.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-white/30">Tidak ada tugas aktif.</p>
              ) : null}
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Aktivitas terbaru" hint="7 hari terakhir" />
            <PanelBody className="pt-1">
              {activities.map((activity, index) => (
                <div
                  key={`${activity.title}-${index}`}
                  className="flex items-start gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0 first:pt-1"
                >
                  <Dot tone={activity.tone} className="mt-1.5" />
                  <div className="min-w-0">
                    <p className="text-[11.5px] text-white/80">{activity.title}</p>
                    <p className="mt-0.5 text-[10px] text-white/35">{activity.meta}</p>
                  </div>
                </div>
              ))}
              {activities.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-white/30">Belum ada aktivitas.</p>
              ) : null}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead
              title="Status invoice"
              hint={`${invoices.length} total`}
              action={
                <Link href="/dashboard/invoices" className="text-[10.5px] text-primary">
                  Semua
                </Link>
              }
            />
            <PanelBody className="space-y-2.5 py-3">
              {statusBreakdown.map((status) => (
                <div key={status.label}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="flex items-center gap-1.5 text-white/60">
                      <Dot tone={status.tone} />
                      {status.label}
                    </span>
                    <span className="text-white/45">
                      {status.count} invoice ·{" "}
                      <span className="font-medium text-white/70">{idrShort(status.value)}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${invoices.length ? (status.count / invoices.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
