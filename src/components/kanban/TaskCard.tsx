"use client";

import { Archive, Calendar, Pencil, Pin, Trash2, User } from "lucide-react";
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
      className={`group shrink-0 cursor-grab gap-3 rounded-lg border-border/70 bg-card py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-[border-color,box-shadow,opacity] duration-150 hover:border-foreground/20 hover:shadow-[0_2px_6px_rgba(0,0,0,0.06)] active:cursor-grabbing dark:shadow-none dark:hover:shadow-none ${
        task.isInnovation
          ? "border-l-2 border-l-primary"
          : task.priority === "high"
            ? "border-l-2 border-l-rose-500"
            : ""
      } ${isDragging ? "opacity-50" : ""}`}
    >
     <CardHeader className="gap-2 px-4 pb-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {shortId}
          </span>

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

        {(task.isInnovation || relativeDate) && (
          <div className="flex flex-wrap items-center gap-2">
            {task.isInnovation && (
              <Badge
                variant="outline"
                className="h-5 rounded border-primary/30 bg-primary/10 px-1.5 text-xs font-medium text-primary"
              >
                Urgent
              </Badge>
            )}
            {relativeDate && (
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {relativeDate}
              </span>
            )}
          </div>
        )}

        {/* Baris 3: Judul Task */}
        <CardTitle className="text-sm font-medium leading-snug text-foreground">
          {task.title}
        </CardTitle>
      </CardHeader>

      {(task.description || task.assignee || dueMeta) && (
        <CardContent className="space-y-2 px-4 py-0">
          {task.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {task.description}
            </p>
          )}
          {(task.assignee || dueMeta) && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {task.assignee && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span className="max-w-28 truncate">{task.assignee}</span>
                </span>
              )}
              {dueMeta && (
                <span
                  className={`inline-flex items-center gap-1.5 tabular-nums ${
                    dueMeta.isUrgent ? "font-medium text-destructive" : ""
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{dueMeta.label}</span>
                </span>
              )}
            </div>
          )}
        </CardContent>
      )}

      <CardFooter className="flex items-center justify-between gap-2 border-t border-border/50 px-4 pt-3">
        <Badge
          variant="outline"
          className="h-6 gap-1.5 rounded-md border-border/70 bg-muted/40 px-2 text-xs font-normal text-foreground/80"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
          {priority.label}
        </Badge>

        <Select
          value={task.status}
          onValueChange={(val) => onStatusChange(task.id, val as TaskStatus)}
        >
          <SelectTrigger className="h-6 w-auto gap-1.5 rounded-md border-transparent bg-transparent px-2 text-xs text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground focus:ring-0">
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
