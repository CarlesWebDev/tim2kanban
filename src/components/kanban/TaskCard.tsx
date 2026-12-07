"use client";

import { Archive, Calendar, Pencil, Pin, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { priorityMeta } from "@/data/kanban";
import type { TaskCardProps, TaskStatus } from "../../types/kanban";

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function formatRelativeDate(value?: Date | string) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / 86_400_000,
  );
  const timeStr = formatTime(date);

  if (diffDays <= 0) return `Hari ini, ${timeStr}`;
  if (diffDays === 1) return `Kemarin, ${timeStr}`;
  if (diffDays < 7) return `${diffDays}h lalu, ${timeStr}`;

  const dateStr = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
  return `${dateStr}, ${timeStr}`;
}

function getDueMeta(dueDate: string | null | undefined, status: TaskStatus) {
  if (!dueDate) return null;
  const hasTime = dueDate.includes("T");
  const parsed = new Date(hasTime ? dueDate : `${dueDate}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  );
  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);
  const timeSuffix = hasTime ? ` · ${formatTime(parsed)}` : "";

  if (
    (hasTime ? parsed.getTime() < now.getTime() : diffDays < 0) &&
    status !== "done"
  ) {
    return { label: `Terlambat${timeSuffix}`, isUrgent: true };
  }
  if (diffDays === 0) {
    return { label: `Hari ini${timeSuffix}`, isUrgent: status !== "done" };
  }
  if (diffDays === 1) {
    return { label: `Besok${timeSuffix}`, isUrgent: false };
  }

  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(parsed);
  return {
    label: `${dateLabel}${timeSuffix}`,
    isUrgent: false,
  };
}

function getAssigneeInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TaskCard({
  task,
  isDragging = false,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleInnovation,
  onArchive,
  onDragStart,
  onDragEnd,
}: TaskCardProps) {
  const priority = priorityMeta[task.priority];
  const shortId = `TSK-${task.id.slice(0, 4).toUpperCase()}`;
  const relativeDate = formatRelativeDate(task.createdAt);
  const dueMeta = getDueMeta(task.dueDate, task.status);

  return (
    <Card
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart?.(task.id);
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`group shrink-0 cursor-grab gap-3 rounded-sm border-[1.5px] border-border bg-card py-3.5 brutal-shadow brutal-press hover:border-foreground/35 active:cursor-grabbing ${
        task.isInnovation
          ? "border-l-4 border-l-primary"
          : task.priority === "high"
            ? "border-l-4 border-l-rose-500"
            : ""
      } ${isDragging ? "opacity-45" : ""}`}
    >
      <CardHeader className="gap-2 px-3.5 pb-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
              {shortId}
            </span>
            {task.isInnovation && (
              <Badge
                variant="outline"
                className="h-4.5 rounded-[2px] border-primary/50 bg-primary/15 px-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-primary"
              >
                Urgent
              </Badge>
            )}
          </div>

          <div
            className={`flex shrink-0 items-center gap-0.5 transition-opacity ${
              task.isInnovation
                ? "opacity-100"
                : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
            }`}
          >
            {onToggleInnovation && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`h-6 w-6 ${
                  task.isInnovation
                    ? "text-primary hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => onToggleInnovation(task)}
                aria-label={
                  task.isInnovation
                    ? "Hapus tanda Urgent"
                    : "Tandai sebagai Urgent"
                }
                title={
                  task.isInnovation ? "Tugas Urgent" : "Tandai sebagai Urgent"
                }
              >
                <Pin className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            )}
            {task.status === "done" && onArchive && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => onArchive(task.id)}
                aria-label="Arsipkan ke riwayat"
                title="Arsipkan ke riwayat"
              >
                <Archive className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(task)}
              aria-label="Edit task"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(task.id)}
              aria-label="Hapus task"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </div>
        </div>

        <CardTitle className="text-sm font-medium leading-snug text-foreground">
          {task.title}
        </CardTitle>
      </CardHeader>

      {(task.description || dueMeta || relativeDate) && (
        <CardContent className="space-y-2.5 px-3.5 py-0">
          {task.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {task.description}
            </p>
          )}
          {(dueMeta || relativeDate) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {dueMeta && (
                <span
                  className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    dueMeta.isUrgent
                      ? "border-destructive/40 bg-destructive/12 font-semibold text-destructive"
                      : "border-border/80 bg-muted/70 text-muted-foreground"
                  }`}
                >
                  <Calendar className="h-3 w-3" strokeWidth={1.5} />
                  <span>{dueMeta.label}</span>
                </span>
              )}
              {relativeDate && !dueMeta && (
                <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums">
                  {relativeDate}
                </span>
              )}
            </div>
          )}
        </CardContent>
      )}

      <CardFooter className="flex items-center justify-between gap-2 border-t border-border/70 px-3.5 pt-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className="h-5.5 gap-1.5 rounded-[3px] border-border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-foreground/85"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
            {priority.label}
          </Badge>

          {task.assignee && (
            <span
              className="inline-flex min-w-0 items-center gap-1 rounded-[3px] border border-border bg-muted/40 py-0.5 pr-1.5 pl-0.5 text-[11px] text-muted-foreground"
              title={`PIC: ${task.assignee}`}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border border-foreground/15 bg-background font-mono text-[9px] font-bold text-foreground/85">
                {getAssigneeInitials(task.assignee)}
              </span>
              <span className="max-w-16 truncate">{task.assignee}</span>
            </span>
          )}
        </div>

        <Select
          value={task.status}
          onValueChange={(val) => onStatusChange(task.id, val as TaskStatus)}
        >
          <SelectTrigger className="h-6 w-auto shrink-0 gap-1 rounded-md border-transparent bg-transparent px-1.5 text-[11px] text-muted-foreground shadow-none hover:bg-muted/70 hover:text-foreground focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="backlog" className="text-xs">
              Backlog
            </SelectItem>
            <SelectItem value="todo" className="text-xs">
              To Do
            </SelectItem>
            <SelectItem value="in-progress" className="text-xs">
              In Progress
            </SelectItem>
            <SelectItem value="done" className="text-xs">
              Done
            </SelectItem>
          </SelectContent>
        </Select>
      </CardFooter>
    </Card>
  );
}
