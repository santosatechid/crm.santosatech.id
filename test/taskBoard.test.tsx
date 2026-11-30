import { describe, expect, it, mock } from "bun:test";
import { render, screen, within } from "@testing-library/react";

import { type Task, tasks } from "@/lib/crm/data";

mock.module("next/navigation", () => ({
  useRouter: () => ({ push: mock(() => {}), replace: mock(() => {}), refresh: mock(() => {}) }),
  useSearchParams: () => new URLSearchParams(),
}));

// Loaded after the router mock so the client component gets the stub.
const { TaskBoard } = await import("@/components/crm/taskBoard");

describe("TaskBoard", () => {
  it("renders one column per status with the matching task count", () => {
    render(<TaskBoard initial={tasks} />);

    for (const [title, status] of [
      ["To Do", "todo"],
      ["Progress", "progress"],
      ["Selesai", "done"],
    ] as const) {
      const heading = screen.getByText(title);
      expect(heading).toBeTruthy();
      const expected = String(tasks.filter((task) => task.status === status).length);
      const column = heading.closest("[data-slot='kanban-column']");
      expect(column).not.toBeNull();
      expect(within(column as HTMLElement).getByText(expected)).toBeTruthy();
    }
  });

  it("shows task titles in their own column", () => {
    const sample: Task[] = [
      { ...tasks[0], id: "a", title: "Tugas todo", status: "todo" },
      { ...tasks[1], id: "b", title: "Tugas progress", status: "progress" },
      { ...tasks[2], id: "c", title: "Tugas selesai", status: "done" },
    ];
    render(<TaskBoard initial={sample} />);

    const title = screen.getByText("Tugas todo");
    const column = title.closest("[data-slot='kanban-column']") as HTMLElement;
    expect(column.getAttribute("data-value")).toBe("todo");
    expect(screen.getByText("Tugas progress")).toBeTruthy();
    expect(screen.getByText("Tugas selesai")).toBeTruthy();
  });

  it("renders an empty-state hint for a column with no tasks", () => {
    render(<TaskBoard initial={[tasks[0]]} />);
    expect(screen.getAllByText("Tarik kartu ke sini").length).toBeGreaterThan(0);
  });
});
