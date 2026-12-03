"use client";

import { CheckCircle2, Circle, CircleDot } from "lucide-react";

interface PreviewTask {
  id: string;
  date: string;
  title: string;
  priority: "high" | "medium" | "low";
}

const previewColumns: {
  id: "todo" | "in-progress" | "done";
  title: string;
  tasks: PreviewTask[];
}[] = [
  {
    id: "todo",
    title: "To Do",
    tasks: [
      {
        id: "TSK-4F19A2",
        date: "Hari ini",
        title: "Rapikan validasi skema form tugas",
        priority: "medium",
      },
      {
        id: "TSK-7B20D4",
        date: "Kemarin",
        title: "Tambah ekspor ringkasan mingguan",
        priority: "low",
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    tasks: [
      {
        id: "TSK-8C31B0",
        date: "Hari ini",
        title: "Integrasi sinkronisasi status real-time",
        priority: "high",
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        id: "TSK-1A94E6",
        date: "2h lalu",
        title: "Dukungan mode gelap dan token warna",
        priority: "medium",
      },
      {
        id: "TSK-3D08F1",
        date: "3h lalu",
        title: "Pintasan keyboard untuk pencarian cepat",
        priority: "low",
      },
    ],
  },
];

const priorityStyle: Record<
  PreviewTask["priority"],
  { label: string; dot: string }
> = {
  high: { label: "Tinggi", dot: "bg-rose-500" },
  medium: { label: "Sedang", dot: "bg-amber-500" },
  low: { label: "Rendah", dot: "bg-emerald-500" },
};

function ColumnIcon({ id }: { id: "todo" | "in-progress" | "done" }) {
  if (id === "in-progress") {
    return <CircleDot className="h-4 w-4 text-primary" strokeWidth={1.5} />;
  }
  if (id === "done") {
    return (
      <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={1.5} />
    );
  }
  return <Circle className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />;
}

export function AuthPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-2xl select-none rounded-2xl border border-border bg-background shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-none"
    >
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-foreground">
            Papan Tugas
          </span>
          <span className="text-border">/</span>
          <div className="flex items-center gap-2">
            <div className="flex h-1.5 w-20 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-2/5 bg-emerald-500" />
              <div className="h-full w-1/5 bg-primary" />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              2/5 selesai
            </span>
          </div>
        </div>
        <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
          + Tambah Task
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4">
        {previewColumns.map((column) => (
          <div
            key={column.id}
            className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/25 p-3"
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <ColumnIcon id={column.id} />
                <span className="text-xs font-medium text-foreground/90">
                  {column.title}
                </span>
              </div>
              <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground tabular-nums">
                {column.tasks.length}
              </span>
            </div>

            <div className="space-y-2">
              {column.tasks.map((task) => {
                const priority = priorityStyle[task.priority];
                return (
                  <div
                    key={task.id}
                    className={`rounded-lg border border-border/70 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-none ${
                      task.priority === "high"
                        ? "border-l-2 border-l-rose-500"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
                      <span>{task.id}</span>
                      <span className="text-border">·</span>
                      <span>{task.date}</span>
                    </div>
                    <p className="mt-2 text-xs font-medium leading-snug text-foreground">
                      {task.title}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 border-t border-border/50 pt-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${priority.dot}`}
                      />
                      <span className="text-xs text-muted-foreground">
                        {priority.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
