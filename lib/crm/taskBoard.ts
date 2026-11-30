import { type Task, taskColumns } from "./data";

export type TaskColumns = Record<string, Task[]>;

/** Bucket tasks into one array per board column status. */
export function groupTasksByStatus(tasks: Task[]): TaskColumns {
  return Object.fromEntries(
    taskColumns.map((col) => [col.status, tasks.filter((task) => task.status === col.status)]),
  );
}
