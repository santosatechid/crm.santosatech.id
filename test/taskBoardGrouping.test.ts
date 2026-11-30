import { describe, expect, it } from "bun:test";

import { groupTasksByStatus } from "@/lib/crm/taskBoard";
import { type Task, tasks } from "@/lib/crm/data";

const makeTask = (overrides: Partial<Task>): Task => ({
  id: "t-1",
  title: "Tugas",
  client: "Klien",
  assignee: "Andi",
  assigneeInitials: "AR",
  due: "28 Nov",
  priority: "Sedang",
  status: "todo",
  tags: [],
  description: "",
  comments: [],
  ...overrides,
});

describe("groupTasksByStatus", () => {
  it("creates one bucket per board column, in column order", () => {
    const columns = groupTasksByStatus(tasks);
    expect(Object.keys(columns)).toEqual(["todo", "progress", "done"]);
  });

  it("puts each task under its own status", () => {
    const columns = groupTasksByStatus([
      makeTask({ id: "a", status: "todo" }),
      makeTask({ id: "b", status: "progress" }),
      makeTask({ id: "c", status: "done" }),
      makeTask({ id: "d", status: "done" }),
    ]);

    expect(columns.todo.map((task) => task.id)).toEqual(["a"]);
    expect(columns.progress.map((task) => task.id)).toEqual(["b"]);
    expect(columns.done.map((task) => task.id)).toEqual(["c", "d"]);
  });

  it("keeps empty columns instead of dropping them", () => {
    const columns = groupTasksByStatus([makeTask({ status: "progress" })]);
    expect(columns.todo).toEqual([]);
    expect(columns.done).toEqual([]);
  });
});
