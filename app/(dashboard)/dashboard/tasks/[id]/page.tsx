import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CalendarDays, FileText, Flag, Send, User } from "lucide-react";

import { TaskComments } from "@/components/crm/taskComments";
import { TaskStatusControl } from "@/components/crm/taskStatusControl";
import {
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  btnPrimary,
} from "@/components/crm/primitives";
import { idr, invoiceTone, priorityTone, taskStatusLabel, taskTone } from "@/lib/crm/data";
import { getTaskDetail, listInvoices } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const { id } = await params;
  const [task, invoices] = await Promise.all([
    getTaskDetail(workspace.clientId, id),
    listInvoices(workspace.clientId),
  ]);
  if (!task) notFound();

  const relatedInvoices = task.clientId
    ? invoices.filter((invoice) => invoice.clientId === task.clientId).slice(0, 3)
    : [];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={`Tugas · ${task.client}`}
        title={task.title}
        badges={
          <>
            <Pill tone={taskTone(task.status)}>{taskStatusLabel(task.status)}</Pill>
            <Pill tone={priorityTone(task.priority)}>
              <Flag className="size-2.5" />
              Prioritas {task.priority.toLowerCase()}
            </Pill>
          </>
        }
        description={`Ditugaskan ke ${task.assignee || "belum ada"} · tenggat ${task.due || "belum ditentukan"}`}
        actions={
          <>
            <Link href="/dashboard/invoices/new" className={btnPrimary}>
              <FileText className="size-3.5" />
              Buat invoice
            </Link>
            <TaskStatusControl taskId={task.id} status={task.status} />
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Deskripsi" />
            <PanelBody className="py-3">
              <p className="text-[11.5px] leading-relaxed text-white/60">
                {task.description || "Belum ada deskripsi."}
              </p>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Komentar" hint={`${task.comments.length} komentar`} />
            <TaskComments taskId={task.id} initial={task.comments} />
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Detail tugas" />
            <PanelBody className="space-y-2 py-3">
              <KV
                k={
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-white/35" />
                    Status
                  </span>
                }
                v={taskStatusLabel(task.status)}
              />
              <KV
                k={
                  <span className="flex items-center gap-1.5">
                    <Flag className="size-2.5" />
                    Prioritas
                  </span>
                }
                v={<span className="text-destructive-strong">{task.priority}</span>}
              />
              <KV
                k={
                  <span className="flex items-center gap-1.5">
                    <User className="size-2.5" />
                    Penanggung jawab
                  </span>
                }
                v={task.assignee || "—"}
              />
              <KV
                k={
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-2.5" />
                    Tenggat
                  </span>
                }
                v={task.due || "—"}
              />
              <KV
                k={
                  <span className="flex items-center gap-1.5">
                    <FileText className="size-2.5" />
                    Klien
                  </span>
                }
                v={task.client}
              />
              <KV k="Tag" v={task.tags.length ? task.tags.join(", ") : "—"} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Invoice terkait" hint={`${relatedInvoices.length} invoice`} />
            <PanelBody className="space-y-2 py-3">
              {relatedInvoices.length === 0 ? (
                <p className="text-[11px] text-white/30">Belum ada invoice untuk klien ini.</p>
              ) : (
                relatedInvoices.map((invoice) => (
                  <Link
                    key={invoice.id}
                    href={`/dashboard/invoices/${invoice.id}`}
                    className="flex items-center justify-between gap-2 rounded-md border border-white/[0.07] px-2.5 py-2 hover:border-white/20"
                  >
                    <div>
                      <p className="text-[10.5px] font-medium text-white/80">{invoice.number}</p>
                      <Pill tone={invoiceTone(invoice.status)} className="mt-1">
                        {invoice.status}
                      </Pill>
                    </div>
                    <span className="text-[11px] font-medium text-white/70">{idr(invoice.total)}</span>
                    <span className="text-white/20">›</span>
                  </Link>
                ))
              )}
              <Link href="/dashboard/invoices/new" className={`${btnPrimary} mt-1 w-full`}>
                <Send className="size-3.5" />
                Buat invoice dari tugas ini
              </Link>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
