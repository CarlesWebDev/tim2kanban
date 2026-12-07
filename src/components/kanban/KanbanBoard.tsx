"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  Check,
  ChevronDown,
  Copy,
  Crosshair,
  Download,
  History,
  Plus,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import {
  exportTasksToExcel,
  exportTasksToPdf,
} from "@/app/lib/exportTasks";
import { useOnlineStatus } from "@/app/lib/useOnlineStatus";
import { WIP_LIMIT } from "@/data/kanban";
import {
  MOTION_EASE,
  MOTION_SPRING,
  MOTION_SPRING_SNAPPY,
} from "@/components/motion/MotionProvider";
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
import { ColumnIcon } from "./ColumnIcon";
import { ExcelIcon, PdfIcon } from "./ExportIcons";
import { HistoryDialog } from "./HistoryDialog";
import { TaskCard } from "./TaskCard";
import { TaskDialog } from "./TaskDialog";
import { DeleteTaskDialog } from "./DeleteTaskDialog";
import { AlertDemo, AlertType } from "./Alert";

function isDueTodayOrOverdue(dueDate?: string | null) {
  if (!dueDate) return false;
  const parsed = new Date(dueDate.includes("T") ? dueDate : `${dueDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
  );
  return parsed.getTime() <= endOfToday.getTime();
}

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
    archiveTask,
    restoreTask,
    archiveAllDone,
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
      archiveTask: state.archiveTask,
      restoreTask: state.restoreTask,
      archiveAllDone: state.archiveAllDone,
      deleteTask: state.deleteTask,
    })),
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>(
    "all",
  );
  const [focusOnly, setFocusOnly] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportingType, setExportingType] = useState<"pdf" | "excel" | null>(
    null,
  );

  const exportMenuRef = useRef<HTMLDivElement>(null);

  const [alertMsg, setAlertMsg] = useState<boolean>(false);
  const [alertType, setAlertType] = useState<AlertType>("none");

  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const isOnline = useOnlineStatus();
  const wasOfflineRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
    } else if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      void fetchTasks();
    }
  }, [isOnline, fetchTasks]);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handlePointerDown);
    return () => window.removeEventListener("mousedown", handlePointerDown);
  }, [exportMenuOpen]);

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

  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.isArchived),
    [tasks],
  );

  const archivedTasks = useMemo(
    () => tasks.filter((t) => t.isArchived),
    [tasks],
  );

  const progress = useMemo(() => {
    const total = activeTasks.length;
    if (total === 0) {
      return { total: 0, done: 0, inProgressPct: 0, donePct: 0 };
    }
    const done = activeTasks.filter((t) => t.status === "done").length;
    const inProgress = activeTasks.filter((t) => t.status === "in-progress").length;
    return {
      total,
      done,
      donePct: (done / total) * 100,
      inProgressPct: (inProgress / total) * 100,
    };
  }, [activeTasks]);

  const tasksByStatus = useMemo(() => {
    const keyword = searchQuery.toLowerCase().trim();
    const grouped: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      "in-progress": [],
      done: [],
    };

    for (const task of activeTasks) {
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      const matchesQuery =
        !keyword ||
        task.title.toLowerCase().includes(keyword) ||
        (task.description ?? "").toLowerCase().includes(keyword) ||
        task.assignee.toLowerCase().includes(keyword);
      const matchesFocus =
        !focusOnly ||
        (task.status !== "done" &&
          (task.priority === "high" ||
            task.isInnovation ||
            isDueTodayOrOverdue(task.dueDate)));

      if (matchesPriority && matchesQuery && matchesFocus) {
        grouped[task.status].push(task);
      }
    }

    return grouped;
  }, [activeTasks, priorityFilter, searchQuery, focusOnly]);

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
    setAlertType("move");
    setAlertMsg(true);
  };

  const handleArchiveTask = async (id: string) => {
    await archiveTask(id);
    setAlertType("archive");
    setAlertMsg(true);
  };

  const handleArchiveAllDone = async () => {
    await archiveAllDone();
    setAlertType("archive");
    setAlertMsg(true);
  };

  const handleRestoreTask = async (id: string) => {
    await restoreTask(id);
    setAlertType("restore");
    setAlertMsg(true);
  };

  const handleToggleInnovation = async (task: Task) => {
    await updateTask({ id: task.id, isInnovation: !task.isInnovation });
  };

  const handleCopySummary = async () => {
    const lines: string[] = [
      `Ringkasan Progres Kanban (${progress.done}/${progress.total} selesai)`,
      "",
    ];

    for (const col of columns) {
      const items = activeTasks.filter((t) => t.status === col.id);
      lines.push(`## ${col.title} (${items.length})`);
      if (items.length === 0) {
        lines.push("- (Kosong)");
      } else {
        for (const item of items) {
          const tags: string[] = [];
          if (item.isInnovation) tags.push("Urgent");
          if (item.assignee) tags.push(item.assignee);
          if (item.dueDate) tags.push(`Tenggat: ${item.dueDate}`);
          const suffix = tags.length > 0 ? ` [${tags.join(" · ")}]` : "";
          lines.push(`- ${item.title}${suffix}`);
        }
      }
      lines.push("");
    }

    try {
      await navigator.clipboard.writeText(lines.join("\n").trim());
      setCopiedSummary(true);
      setExportMenuOpen(false);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard permission errors.
    }
  };

  const handleExportPdf = async () => {
    setExportingType("pdf");
    try {
      await exportTasksToPdf(activeTasks);
      setExportMenuOpen(false);
    } finally {
      setExportingType(null);
    }
  };

  const handleExportExcel = async () => {
    setExportingType("excel");
    try {
      await exportTasksToExcel(activeTasks);
      setExportMenuOpen(false);
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b-[1.5px] border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-sm font-semibold uppercase tracking-wider text-foreground">
              Papan Tugas
            </h1>
            <span className="text-border">/</span>
            <div data-tour="progress-bar" className="flex items-center gap-2">
              <div
                className="flex h-2 w-24 overflow-hidden rounded-[2px] border border-border bg-muted"
                aria-label={`${progress.done} dari ${progress.total} tugas selesai`}
              >
                <motion.div
                  initial={false}
                  animate={{ width: `${progress.donePct}%` }}
                  transition={MOTION_SPRING}
                  className="h-full bg-emerald-500"
                />
                <motion.div
                  initial={false}
                  animate={{ width: `${progress.inProgressPct}%` }}
                  transition={MOTION_SPRING}
                  className="h-full bg-primary"
                />
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {progress.done}/{progress.total} selesai
                {progress.total > 0 && (
                  <span className="text-muted-foreground/70">
                    {" "}
                    · {Math.round(progress.donePct)}%
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              data-tour="search-box"
              className="relative min-w-[160px] flex-1 sm:w-48 sm:flex-none"
            >
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
              <Input
                ref={searchInputRef}
                placeholder="Cari tugas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 bg-muted/50 pr-8 pl-8 text-xs shadow-none focus-visible:bg-background"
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
              <SelectTrigger
                data-tour="priority-filter"
                className="h-8 w-[140px] bg-muted/40 text-xs shadow-none"
              >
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

            <Button
              type="button"
              data-tour="focus-filter"
              variant={focusOnly ? "secondary" : "outline"}
              size="sm"
              className={`h-8 gap-1.5 px-2.5 text-xs shadow-none ${
                focusOnly
                  ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
                  : ""
              }`}
              onClick={() => setFocusOnly((prev) => !prev)}
              aria-pressed={focusOnly}
              title="Tampilkan tugas prioritas tinggi, inovasi, atau mendekati tenggat"
            >
              <Crosshair className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Fokus Hari Ini</span>
            </Button>

            <Button
              type="button"
              data-tour="history-btn"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 px-2.5 text-xs shadow-none"
              onClick={() => setHistoryOpen(true)}
              aria-label="Riwayat tugas"
              title="Riwayat tugas yang diarsipkan"
            >
              <History className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden md:inline">Riwayat</span>
              {archivedTasks.length > 0 && (
                <span className="rounded bg-muted px-1 font-mono text-xs text-muted-foreground tabular-nums">
                  {archivedTasks.length}
                </span>
              )}
            </Button>

            <div ref={exportMenuRef} data-tour="export-menu" className="relative">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 px-2.5 text-xs shadow-none"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
              >
                {copiedSummary ? (
                  <Check
                    className="h-3.5 w-3.5 text-emerald-500"
                    strokeWidth={1.5}
                  />
                ) : (
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                <span className="hidden md:inline">
                  {copiedSummary ? "Tersalin" : "Ekspor"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
              </Button>

              <AnimatePresence>
                {exportMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    className="absolute left-0 z-30 mt-2 w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md sm:right-0 sm:left-auto"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleCopySummary()}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-muted"
                    >
                      <Copy className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
                      <span>Salin Ringkasan</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      disabled={exportingType !== null || tasks.length === 0}
                      onClick={() => void handleExportPdf()}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-muted disabled:opacity-50"
                    >
                      <PdfIcon className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                      <span>
                        {exportingType === "pdf"
                          ? "Membuat PDF..."
                          : "Unduh PDF (.pdf)"}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      disabled={exportingType !== null || tasks.length === 0}
                      onClick={() => void handleExportExcel()}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-muted disabled:opacity-50"
                    >
                      <ExcelIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        {exportingType === "excel"
                          ? "Membuat Excel..."
                          : "Unduh Excel (.xlsx)"}
                      </span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div
              data-tour="new-task"
              whileTap={{ scale: 0.98 }}
              className="inline-flex"
            >
              <Button
                type="button"
                size="sm"
                className="h-8 gap-2 rounded-sm border-[1.5px] border-foreground/85 px-3 text-xs font-medium brutal-shadow-primary brutal-press"
                onClick={() => handleOpenCreate("todo")}
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                <span>Tambah Task</span>
                <kbd className="hidden h-5 items-center rounded-[2px] border border-primary-foreground/30 bg-primary-foreground/15 px-1.5 font-mono text-[11px] text-primary-foreground sm:inline-flex">
                  N
                </kbd>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6 xl:min-h-0">
        {focusOnly && (
          <div className="flex shrink-0 items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-xs">
            <div className="flex items-center gap-2 text-foreground">
              <Crosshair className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              <span>
                <span className="font-medium">Fokus Hari Ini aktif</span>
                <span className="text-muted-foreground">
                  {" "}
                  · Menampilkan{" "}
                  <span className="tabular-nums">
                    {Object.values(tasksByStatus).reduce(
                      (sum, list) => sum + list.length,
                      0,
                    )}
                  </span>{" "}
                  dari{" "}
                  <span className="tabular-nums">{activeTasks.length}</span>{" "}
                  tugas
                  (Prioritas Tinggi, Urgent, atau Tenggat hari ini/terlambat)
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFocusOnly(false)}
              className="shrink-0 font-medium text-primary underline-offset-4 hover:underline"
            >
              Tampilkan semua
            </button>
          </div>
        )}

        {error && isOnline && (
          <div className="shrink-0 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Memuat tugas...
          </div>
        ) : (
          <LayoutGroup id="kanban-board-tasks">
            <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2 xl:min-h-0 xl:grid-cols-4 xl:grid-rows-1">
              {columns.map((column, columnIndex) => {
                const columnTasks = tasksByStatus[column.id];
                const isDropTarget = dragOverColumn === column.id;
                const isWipFull =
                  column.id === "in-progress" && columnTasks.length >= WIP_LIMIT;

                return (
                  <motion.section
                    key={column.id}
                    data-tour={`col-${column.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: isDropTarget ? 1.008 : 1,
                    }}
                    transition={{
                      opacity: { duration: 0.28, delay: columnIndex * 0.04, ease: MOTION_EASE },
                      y: { ...MOTION_SPRING, delay: columnIndex * 0.04 },
                      scale: MOTION_SPRING_SNAPPY,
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
                    className={`flex flex-col rounded-md border-[1.5px] p-3 transition-colors duration-150 xl:min-h-0 xl:overflow-hidden ${
                      isDropTarget
                        ? "bg-dot-grid border-primary bg-primary/[0.06]"
                        : "border-border bg-muted/45"
                    }`}
                  >
                    <div className="mb-3 shrink-0 space-y-2 border-b border-border/70 pb-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ColumnIcon status={column.id} />
                          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                            {column.title}
                          </h2>
                          <motion.div
                            key={`${column.id}-${columnTasks.length}`}
                            initial={{ scale: 0.8, opacity: 0.6 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={MOTION_SPRING_SNAPPY}
                          >
                            <Badge
                              variant="secondary"
                              className={`h-5 min-w-5 justify-center rounded-sm border px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
                                isWipFull
                                  ? "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : "border-foreground/15 bg-background text-foreground/85"
                              }`}
                            >
                              {column.id === "in-progress"
                                ? `${columnTasks.length}/${WIP_LIMIT}`
                                : columnTasks.length}
                            </Badge>
                          </motion.div>
                          {isWipFull && (
                            <motion.span
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={MOTION_SPRING_SNAPPY}
                              className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300"
                            >
                              WIP penuh
                            </motion.span>
                          )}
                        </div>

                        <div className="flex items-center gap-0.5">
                          {column.id === "done" && columnTasks.length > 0 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-sm text-muted-foreground hover:text-foreground"
                              onClick={() => void handleArchiveAllDone()}
                              aria-label="Arsipkan semua tugas Done"
                              title="Arsipkan semua ke Riwayat"
                            >
                              <Archive className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-sm text-muted-foreground hover:text-foreground"
                            onClick={() => handleOpenCreate(column.id)}
                            aria-label={`Tambah task ke ${column.title}`}
                          >
                            <Plus className="h-4 w-4" strokeWidth={1.75} />
                          </Button>
                        </div>
                      </div>

                      {column.id === "in-progress" && columnTasks.length > 0 && (
                        <div className="h-1.5 w-full overflow-hidden rounded-[2px] border border-border/80 bg-background/70">
                          <motion.div
                            initial={false}
                            animate={{
                              width: `${Math.min(100, (columnTasks.length / WIP_LIMIT) * 100)}%`,
                            }}
                            transition={MOTION_SPRING}
                            className={`h-full ${
                              isWipFull ? "bg-amber-500" : "bg-primary"
                            }`}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 xl:min-h-0 xl:overflow-y-auto xl:pr-1">
                      {columnTasks.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={MOTION_SPRING}
                          className="flex h-full min-h-36 flex-col items-center justify-center rounded-sm border-[1.5px] border-dashed border-border bg-background/50 px-4 py-8 text-center"
                        >
                          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                            Belum ada tugas
                          </p>
                          {/* <button
                            type="button"
                            onClick={() => handleOpenCreate(column.id)}
                            className="mt-2.5 inline-flex items-center gap-1 rounded-sm border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground/85 brutal-shadow brutal-press hover:text-foreground"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Tambah tugas</span>
                          </button> */}
                        </motion.div>
                      ) : (
                        <div className="space-y-2.5 pb-1">
                          <AnimatePresence mode="popLayout" initial={false}>
                            {columnTasks.map((task, taskIndex) => (
                              <motion.div
                                key={task.id}
                                layout
                                layoutId={`task-card-${task.id}`}
                                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{
                                  layout: MOTION_SPRING,
                                  opacity: { duration: 0.18 },
                                  y: {
                                    ...MOTION_SPRING,
                                    delay: Math.min(taskIndex * 0.025, 0.15),
                                  },
                                  scale: MOTION_SPRING_SNAPPY,
                                }}
                              >
                                <TaskCard
                                  task={task}
                                  isDragging={draggingTaskId === task.id}
                                  onEdit={handleOpenEdit}
                                  onDelete={handleRequestDelete}
                                  onStatusChange={handleStatusChange}
                                  onToggleInnovation={handleToggleInnovation}
                                  onArchive={handleArchiveTask}
                                  onDragStart={setDraggingTaskId}
                                  onDragEnd={() => {
                                    setDraggingTaskId(null);
                                    setDragOverColumn(null);
                                  }}
                                />
                              </motion.div>
                            ))}
                          </AnimatePresence>
                          {/* <button
                            type="button"
                            onClick={() => handleOpenCreate(column.id)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-dashed border-transparent py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-border hover:bg-background/70 hover:text-foreground"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Tambah tugas</span>
                          </button> */}
                        </div>
                      )}
                    </div>
                  </motion.section>
                );
              })}
            </div>
          </LayoutGroup>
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

      <HistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        archivedTasks={archivedTasks}
        onRestore={handleRestoreTask}
        onDelete={handleRequestDelete}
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
