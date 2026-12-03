"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Circle, CircleDot, Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import type {
  CreateTaskPayload,
  Task,
  TaskPriority,
  TaskStatus,
} from "../../types/kanban";
import { useKanbanStore } from "../../store/useKanbanStore";
import { TaskCard } from "./TaskCard";
import { TaskDialog } from "./TaskDialog";
import { DeleteTaskDialog } from "./DeleteTaskDialog";
import { AlertDemo, AlertType } from "./Alert";

const columnIcons: Record<TaskStatus, ReactNode> = {
  todo: <Circle className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
  "in-progress": <CircleDot className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  done: <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={1.5} />,
};

export function KanbanBoard() {
  const {
    tasks,
    columns,
    isLoading,
    error,
    fetchTasks,
    addTask,
    updateTask,
    moveTask,
    deleteTask,
  } = useKanbanStore(
    useShallow((state) => ({
      tasks: state.tasks,
      columns: state.columns,
      isLoading: state.isLoading,
      error: state.error,
      fetchTasks: state.fetchTasks,
      addTask: state.addTask,
      updateTask: state.updateTask,
      moveTask: state.moveTask,
      deleteTask: state.deleteTask,
    })),
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>(
    "all",
  );

  const [alertMsg, setAlertMsg] = useState<boolean>(false);
  const [alertType, setAlertType] = useState<AlertType>("none");

  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (dialogOpen || deletingTask) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (event.key === "Escape" && target === searchInputRef.current) {
        setSearchQuery("");
        searchInputRef.current?.blur();
        return;
      }

      if (isTyping) return;

      if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setEditingTask(null);
        setDefaultStatus("todo");
        setDialogOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dialogOpen, deletingTask]);

  const progress = useMemo(() => {
    const total = tasks.length;
    if (total === 0) {
      return { total: 0, done: 0, inProgressPct: 0, donePct: 0 };
    }
    const done = tasks.filter((t) => t.status === "done").length;
    const inProgress = tasks.filter((t) => t.status === "in-progress").length;
    return {
      total,
      done,
      donePct: (done / total) * 100,
      inProgressPct: (inProgress / total) * 100,
    };
  }, [tasks]);

  const tasksByStatus = useMemo(() => {
    const keyword = searchQuery.toLowerCase().trim();
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      "in-progress": [],
      done: [],
    };

    for (const task of tasks) {
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      const matchesQuery =
        !keyword ||
        task.title.toLowerCase().includes(keyword) ||
        (task.description ?? "").toLowerCase().includes(keyword);

      if (matchesPriority && matchesQuery) {
        grouped[task.status].push(task);
      }
    }

    return grouped;
  }, [tasks, priorityFilter, searchQuery]);

  const handleOpenCreate = (status: TaskStatus = "todo") => {
    setEditingTask(null);
    setDefaultStatus(status);
    setDialogOpen(true);
  };

  const handleRequestDelete = (id: string) => {
    const target = tasks.find((task) => task.id === id) ?? null;
    setDeletingTask(target);
  };

  const handleConfirmDelete = async (id: string) => {
    await deleteTask(id);
    setDeletingTask(null);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setDefaultStatus(task.status);
    setDialogOpen(true);
  };

  const handleDialogSubmit = async (payload: CreateTaskPayload) => {
    try {
      if (editingTask) {
        return await updateTask({ id: editingTask.id, ...payload });
      }
      return await addTask(payload);
    } catch {
      return { ok: false, error: "Terjadi kesalahan koneksi ke server" };
    }
  };

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    await moveTask(id, status);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-border/60 bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-base font-medium tracking-tight text-foreground">
              Papan Tugas
            </h1>
            <span className="text-border">/</span>
            <div className="flex items-center gap-2">
              <div
                className="flex h-1.5 w-24 overflow-hidden rounded-full bg-muted"
                aria-label={`${progress.done} dari ${progress.total} tugas selesai`}
              >
                <motion.div
                  initial={false}
                  animate={{ width: `${progress.donePct}%` }}
                  transition={{ duration: 0.3, ease: MOTION_EASE }}
                  className="h-full bg-emerald-500"
                />
                <motion.div
                  initial={false}
                  animate={{ width: `${progress.inProgressPct}%` }}
                  transition={{ duration: 0.3, ease: MOTION_EASE }}
                  className="h-full bg-primary"
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {progress.done}/{progress.total} selesai
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
              <Input
                ref={searchInputRef}
                placeholder="Cari"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 bg-muted/40 pr-8 pl-8 text-xs shadow-none focus-visible:bg-background"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Hapus pencarian"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute top-1/2 right-2 hidden h-5 -translate-y-1/2 items-center rounded border border-border bg-background px-1.5 font-mono text-xs text-muted-foreground sm:inline-flex">
                  /
                </kbd>
              )}
            </div>

            <Select
              value={priorityFilter}
              onValueChange={(val) =>
                setPriorityFilter(val as "all" | TaskPriority)
              }
            >
              <SelectTrigger className="h-8 w-[140px] bg-muted/40 text-xs shadow-none">
                <SelectValue placeholder="Prioritas" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="all" className="text-xs">
                  Semua Prioritas
                </SelectItem>
                <SelectItem value="high" className="text-xs">
                  Tinggi
                </SelectItem>
                <SelectItem value="medium" className="text-xs">
                  Sedang
                </SelectItem>
                <SelectItem value="low" className="text-xs">
                  Rendah
                </SelectItem>
              </SelectContent>
            </Select>

            <motion.div whileTap={{ scale: 0.98 }} className="inline-flex">
              <Button
                type="button"
                size="sm"
                className="h-8 gap-2 px-3 text-xs shadow-none"
                onClick={() => handleOpenCreate("todo")}
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                <span>Tambah Task</span>
                <kbd className="hidden h-5 items-center rounded border border-primary-foreground/25 bg-primary-foreground/15 px-1.5 font-mono text-xs text-primary-foreground sm:inline-flex">
                  N
                </kbd>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6 md:min-h-0">
        {error && (
          <div className="shrink-0 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center text-xs text-muted-foreground">
            Memuat tugas...
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-5 md:min-h-0 md:grid-cols-3 md:grid-rows-1">
            {columns.map((column, columnIndex) => {
              const columnTasks = tasksByStatus[column.id];
              const isDropTarget = dragOverColumn === column.id;

              return (
                <motion.section
                  key={column.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.32,
                    delay: columnIndex * 0.045,
                    ease: MOTION_EASE,
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverColumn !== column.id) {
                      setDragOverColumn(column.id);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setDragOverColumn((current) =>
                        current === column.id ? null : current,
                      );
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId =
                      e.dataTransfer.getData("text/plain") || draggingTaskId;
                    setDragOverColumn(null);
                    setDraggingTaskId(null);
                    if (!droppedId) return;
                    const target = tasks.find((t) => t.id === droppedId);
                    if (target && target.status !== column.id) {
                      void handleStatusChange(droppedId, column.id);
                    }
                  }}
                  className={`flex flex-col rounded-xl border p-3 transition-colors duration-150 md:min-h-0 md:overflow-hidden ${
                    isDropTarget
                      ? "border-primary/50 bg-muted/45"
                      : "border-border/60 bg-muted/25"
                  }`}
                >
                  <div className="mb-3 flex shrink-0 items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      {columnIcons[column.id]}
                      <h2 className="text-xs font-medium text-foreground/90">
                        {column.title}
                      </h2>
                      <Badge
                        variant="secondary"
                        className="h-5 min-w-5 justify-center rounded-md px-1.5 text-xs font-medium tabular-nums"
                      >
                        {columnTasks.length}
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                      onClick={() => handleOpenCreate(column.id)}
                      aria-label={`Tambah task ke ${column.title}`}
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.5} />
                    </Button>
                  </div>

                  <div className="flex-1 md:min-h-0 md:overflow-y-auto md:pr-1">
                    {columnTasks.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: MOTION_EASE }}
                        className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-border/60 px-4 py-10 text-center"
                      >
                        <p className="text-xs text-muted-foreground">
                          Belum ada tugas
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenCreate(column.id)}
                          className="mt-2 text-xs font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline"
                        >
                          Tambah ke {column.title}
                        </button>
                      </motion.div>
                    ) : (
                      <div className="space-y-3">
                        <AnimatePresence mode="popLayout" initial={false}>
                          {columnTasks.map((task) => (
                            <motion.div
                              key={task.id}
                              layout="position"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{
                                duration: 0.2,
                                ease: MOTION_EASE,
                              }}
                            >
                              <TaskCard
                                task={task}
                                isDragging={draggingTaskId === task.id}
                                onEdit={handleOpenEdit}
                                onDelete={handleRequestDelete}
                                onStatusChange={handleStatusChange}
                                onDragStart={setDraggingTaskId}
                                onDragEnd={() => {
                                  setDraggingTaskId(null);
                                  setDragOverColumn(null);
                                }}
                              />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </motion.section>
              );
            })}
          </div>
        )}
      </div>

      <TaskDialog
        key={
          editingTask
            ? editingTask.id
            : dialogOpen
              ? `create-${defaultStatus}`
              : "create-closed"
        }
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialTask={editingTask}
        defaultStatus={defaultStatus}
        onSubmit={handleDialogSubmit}
        onOpenAlert={setAlertMsg}
        onEditAlertType={setAlertType}
      />

      <DeleteTaskDialog
        task={deletingTask}
        onOpenChange={(open) => {
          if (!open) setDeletingTask(null);
        }}
        onConfirm={handleConfirmDelete}
        onOpenAlert={setAlertMsg}
        onEditAlertType={setAlertType}
      />

      <AlertDemo
        alertType={alertType}
        onEditAlertType={setAlertType}
        open={alertMsg}
        onOpenChange={setAlertMsg}
      />
    </div>
  );
}
