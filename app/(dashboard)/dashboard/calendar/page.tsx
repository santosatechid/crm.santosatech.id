import { Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { PageHeader, Panel, PanelHead, Pill, btnPrimary } from "@/components/crm/primitives";
import { listTasks } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";
import { cn } from "@/lib/shadcn/utils";

const WEEKS = [
  ["26", "27", "28", "29", "30", "31", "1"],
  ["2", "3", "4", "5", "6", "7", "8"],
  ["9", "10", "11", "12", "13", "14", "15"],
  ["16", "17", "18", "19", "20", "21", "22"],
  ["23", "24", "25", "26", "27", "28", "29"],
  ["30", "1", "2", "3", "4", "5", "6"],
];

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const EVENTS: Record<string, { label: string; tone: "blue" | "green" | "amber" | "red" }[]> = {
  "28": [
    { label: "Kirim invoice termin 2", tone: "blue" },
    { label: "Rapat kickoff proyek", tone: "amber" },
  ],
  "29": [{ label: "BAST & tanda tangan", tone: "green" }],
  "30": [{ label: "Revisi logo klien", tone: "blue" }],
  "2": [{ label: "Foto produk sesi 1", tone: "amber" }],
  "3": [{ label: "Kontrak kerja sama 2027", tone: "green" }],
};

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const tasks = await listTasks(workspace.clientId);
  const agenda = tasks.slice(0, 5);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Kalender · November 2026"
        title="Kalender"
        description="Tenggat tugas, invoice, dan rapat dalam satu tampilan."
        actions={
          <>
            <Pill tone="blue">Bulan</Pill>
            <button type="button" className={btnPrimary}>
              <Plus className="size-3.5" />
              Tambah agenda
            </button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHead title="November 2026" hint="minggu ini disorot" />
          <div className="p-3">
            <div className="grid grid-cols-7 gap-1">
              {DAYS.map((day) => (
                <div key={day} className="pb-1 text-center text-[9.5px] tracking-[0.08em] text-white/30 uppercase">
                  {day}
                </div>
              ))}
              {WEEKS.flat().map((day, index) => {
                const events = EVENTS[day] ?? [];
                const today = day === "28" && index >= 28;
                return (
                  <div
                    key={`${day}-${index}`}
                    className={cn(
                      "flex min-h-[74px] flex-col gap-1 rounded-md border border-white/[0.06] bg-white/[0.02] p-1.5",
                      today && "border-primary/40 bg-primary/[0.06]",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-medium",
                        today ? "text-primary" : "text-white/45",
                      )}
                    >
                      {day}
                    </span>
                    {events.slice(0, 2).map((event) => (
                      <span
                        key={event.label}
                        className={cn(
                          "truncate rounded px-1 py-0.5 text-[8px] font-medium",
                          event.tone === "blue" && "bg-info-surface text-info-strong",
                          event.tone === "green" && "bg-success-surface text-success-strong",
                          event.tone === "amber" && "bg-warning-surface text-warning-strong",
                          event.tone === "red" && "bg-destructive-surface text-destructive-strong",
                        )}
                      >
                        {event.label}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>

        <Panel>
          <PanelHead title="Agenda mendatang" hint="5 item" />
          <div className="px-4">
            {agenda.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded border border-white/[0.08] bg-white/[0.03] text-[9px] text-white/50">
                  {task.due.split(" ")[0]}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-white/80">{task.title}</p>
                  <p className="truncate text-[9.5px] text-white/35">
                    {task.client} · {task.assignee}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
