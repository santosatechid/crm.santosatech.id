import Link from "next/link";
import { AlarmClock, Eye, ListTodo, Plus } from "lucide-react";

import {
  Dot,
  Initials,
  KpiCard,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  btnGhost,
  btnPrimary,
} from "@/components/crm/primitives";
import { redirect } from "next/navigation";

import { listTasks } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

const comments = [
  { name: "Rina Prasetyo", initials: "RP", at: "24 Nov", text: "Mohon sertakan logo lama versi monokrom juga untuk stiker." },
  { name: "Andi Rahmat", initials: "AR", at: "2 jam lalu", text: "Brief sudah saya buka, vendor minta bleed 3 mm." },
  { name: "Sari Wulandari", initials: "SW", at: "24 Nov", text: "Revisi ini masuk termin 2, invoice menyusul." },
  { name: "Dewi Lestari", initials: "DL", at: "2 hari lalu", text: "Sudah saya cek, tidak ada perubahan harga dari vendor." },
  { name: "Andi Rahmat", initials: "AR", at: "3 hari lalu", text: "Moodboard disetujui klien, lanjut ke tahap layout." },
];

const deadlines = [
  { day: "29", month: "Nov", title: "BAST & tanda tangan", meta: "Rumah Kopi · 29 Nov · Sabtu" },
  { day: "30", month: "Nov", title: "Revisi logo klien", meta: "Nusantara Studio · 30 Nov · Minggu" },
  { day: "2", month: "Des", title: "Foto produk sesi 1", meta: "Ruang Rasa · 2 Des · Selasa" },
  { day: "3", month: "Des", title: "Kontrak kerja sama 2027", meta: "Arsitama Group · 3 Des · Rabu" },
];

export const dynamic = "force-dynamic";

export default async function MemberDashboardPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const tasks = await listTasks(workspace.clientId);
  const myTasks = tasks.filter((task) => task.assignee === workspace.name);
  const openTasks = myTasks.filter((task) => task.status !== "done");

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Jumat · 28 November 2026"
        title="Hari ini, Bagas"
        description={`${openTasks.length} tugas terbuka · 1 lewat tenggat · 1 komentar baru dari Rina.`}
        actions={
          <>
            <Link href="/dashboard/tasks/mine" className={btnGhost}>
              <ListTodo className="size-3.5" />
              Tugas saya
            </Link>
            <button type="button" className={btnPrimary}>
              <Plus className="size-3.5" />
              Tambah tugas
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard label="Tugas hari ini" value={openTasks.length} note="1 prioritas tinggi" hint={<ListTodo className="size-3.5" />} />
        <KpiCard label="Lewat tenggat" value="2" note="perlu ditindaklanjuti" noteTone="red" hint={<AlarmClock className="size-3.5" />} />
        <KpiCard label="Selesai minggu ini" value="12" note="+3 dari minggu lalu" noteTone="green" />
        <KpiCard label="Menunggu review" value="3" note="dari Andi & Sari" noteTone="amber" hint={<Eye className="size-3.5" />} />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Tugas hari ini" action={<span className="text-[10px] text-white/35">Jumat, 28 Nov</span>} />
            <div className="px-4">
              {myTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/dashboard/tasks/${task.id}`}
                  className="flex items-center gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0"
                >
                  <span
                    className={`flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border text-[8px] ${
                      task.status === "done"
                        ? "border-success-border bg-success-surface text-success"
                        : "border-white/20"
                    }`}
                  >
                    {task.status === "done" ? "✓" : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-[11.5px] font-medium ${
                        task.status === "done" ? "text-white/35 line-through" : "text-white/85"
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="block text-[10px] text-white/35">{task.client}</span>
                  </span>
                  <span
                    className={`shrink-0 text-[10.5px] font-medium ${
                      task.status === "done" ? "text-white/30" : "text-destructive-strong"
                    }`}
                  >
                    {task.status === "done"
                      ? "Selesai"
                      : task.due.includes("·")
                        ? task.due.split("·")[1].trim()
                        : task.due}
                  </span>
                </Link>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Tenggat berikutnya" hint="minggu ini" />
            <PanelBody className="py-3">
              {deadlines.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-2.5 border-t border-white/[0.05] py-2 first:border-t-0 first:pt-0"
                >
                  <span className="flex size-8 shrink-0 flex-col items-center justify-center rounded border border-white/[0.08] bg-white/[0.03]">
                    <span className="text-[10.5px] leading-none font-semibold text-white/70">
                      {item.day}
                    </span>
                    <span className="text-[7.5px] text-white/35">{item.month}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium text-white/80">{item.title}</p>
                    <p className="truncate text-[9.5px] text-white/35">{item.meta}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Lewat tenggat"
              action={<Pill tone="red" dot={false}>2</Pill>}
            />
            <PanelBody className="space-y-2 py-3">
              {[
                { title: "Review desain kemasan", meta: "Pasar Digital · lewat 3 hari" },
                { title: "Rekap plafon Oktober", meta: "Internal · lewat 1 minggu" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2">
                  <AlarmClock className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                  <div>
                    <p className="text-[11px] font-medium text-white/80">{item.title}</p>
                    <p className="text-[9.5px] text-destructive-strong">{item.meta}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead
              title="Komentar terbaru"
              action={<span className="text-[10px] text-white/35">3 belum dibaca</span>}
            />
            <PanelBody className="py-3">
              {comments.map((comment) => (
                <div
                  key={`${comment.name}-${comment.at}`}
                  className="flex items-start gap-2 border-t border-white/[0.05] py-2 first:border-t-0 first:pt-0"
                >
                  <Initials text={comment.initials} className="size-5 rounded-full text-[8px]" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[10px]">
                      <span className="font-medium text-white/80">{comment.name}</span>
                      <span className="text-white/25">{comment.at}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">{comment.text}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Prioritas saya" />
            <PanelBody className="space-y-2 py-3">
              {myTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center gap-2">
                  <Dot tone={task.priority === "Tinggi" ? "red" : task.priority === "Sedang" ? "amber" : "gray"} />
                  <span className="min-w-0 flex-1 truncate text-[10.5px] text-white/65">{task.title}</span>
                  <span className="text-[9.5px] text-white/30">{task.priority}</span>
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
