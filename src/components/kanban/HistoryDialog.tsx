"use client";

import { useMemo, useState } from "react";
import { Archive, RotateCcw, Search, Trash2, X } from "lucide-react";
import { priorityMeta } from "@/data/kanban";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { HistoryDialogProps } from "@/types/kanban";

function formatArchiveDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(value);
}

export function HistoryDialog({
  open,
  onOpenChange,
  archivedTasks,
  onRestore,
  onDelete,
}: HistoryDialogProps) {
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.toLowerCase().trim();
    if (!keyword) return archivedTasks;
    return archivedTasks.filter(
      (task) =>
        task.title.toLowerCase().includes(keyword) ||
        (task.description ?? "").toLowerCase().includes(keyword) ||
        task.assignee.toLowerCase().includes(keyword),
    );
  }, [archivedTasks, query]);

  const handleAction = async (id: string, action: (taskId: string) => Promise<void>) => {
    setBusyId(id);
    try {
      await action(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 border-border/80 sm:max-w-[540px]">
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-2 text-base font-medium tracking-tight">
            <Archive className="h-4 w-4 text-primary" strokeWidth={1.5} />
            <span>Riwayat Tugas</span>
            <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">
              ({archivedTasks.length})
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Tugas yang sudah diarsipkan dari papan. Kamu bisa memulihkannya
            kembali atau menghapusnya permanen.
          </DialogDescription>
        </DialogHeader>

        {archivedTasks.length > 0 && (
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.5}
            />
            <Input
              placeholder="Cari di riwayat"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-8 bg-muted/40 pr-8 pl-8 text-xs shadow-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}

        <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border/60 px-4 py-10 text-center">
              <p className="text-xs text-muted-foreground">
                {archivedTasks.length === 0
                  ? "Belum ada tugas yang diarsipkan."
                  : "Tidak ada hasil yang cocok."}
              </p>
            </div>
          ) : (
            filtered.map((task) => {
              const priority = priorityMeta[task.priority];
              const shortId = `TSK-${task.id.slice(0, 4).toUpperCase()}`;
              const isBusy = busyId === task.id;

              return (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-card p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums">
                      <span>{shortId}</span>
                      <span className="text-border">·</span>
                      <span>{formatArchiveDate(task.updatedAt)}</span>
                      <span className="text-border">·</span>
                      <span className="inline-flex items-center gap-1 font-sans">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`}
                        />
                        {priority.label}
                      </span>
                    </div>
                    <p className="truncate text-sm font-medium text-foreground">
                      {task.title}
                    </p>
                    {task.assignee && (
                      <p className="text-xs text-muted-foreground">
                        PIC: {task.assignee}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 shadow-none"
                      disabled={isBusy}
                      onClick={() => void handleAction(task.id, onRestore)}
                      aria-label="Pulihkan ke papan"
                      title="Pulihkan ke papan"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground shadow-none hover:text-destructive"
                      disabled={isBusy}
                      onClick={() => onDelete(task.id)}
                      aria-label="Hapus permanen"
                      title="Hapus permanen"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
