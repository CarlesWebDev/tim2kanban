"use client";

import { CheckCircle2, Circle, CircleDot, Layers } from "lucide-react";
import type { TaskStatus } from "@/types/kanban";

export function ColumnIcon({ status }: { status: TaskStatus }) {
  if (status === "backlog") {
    return (
      <Layers className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
    );
  }
  if (status === "in-progress") {
    return <CircleDot className="h-4 w-4 text-primary" strokeWidth={1.5} />;
  }
  if (status === "done") {
    return (
      <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={1.5} />
    );
  }
  return <Circle className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />;
}
