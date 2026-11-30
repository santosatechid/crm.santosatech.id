import { Check } from "lucide-react";

import { TASKS } from "./data";

/** "Tugas saya" column of the fake dashboard. */
export function TaskList() {
  return (
    <div className="lg-glass-soft overflow-hidden rounded-[18px] bg-white/[0.04] lg:w-[330px] lg:shrink-0">
      <div className="flex items-center justify-between px-4 py-3.5">
        <span className="text-[13px] font-semibold">Tugas saya</span>
        <span className="flex items-center gap-1">
          <span className="rounded-full bg-white/[0.12] px-2 py-[3px] text-[10px] font-medium">
            Hari ini
          </span>
          <span className="px-2 py-[3px] text-[10px] font-medium text-[#EBEBF5]/40">Semua</span>
        </span>
      </div>
      {TASKS.map((task) => (
        <div key={task.title} className="lg-hairline flex items-center gap-2.5 px-4 py-2.5">
          <span
            className={`grid size-4 shrink-0 place-items-center rounded-[5px] ${
              task.done ? "bg-[#30D158]" : "border border-white/25"
            }`}
          >
            {task.done && <Check className="size-[11px] text-white" strokeWidth={3} />}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={`truncate text-[12px] font-medium ${
                task.done ? "text-[#EBEBF5]/40" : ""
              }`}
            >
              {task.title}
            </p>
            <p className="truncate text-[10px] text-[#EBEBF5]/40">{task.client}</p>
          </div>
          <span className={`size-1.5 shrink-0 rounded-full ${task.priority}`} />
        </div>
      ))}
    </div>
  );
}
