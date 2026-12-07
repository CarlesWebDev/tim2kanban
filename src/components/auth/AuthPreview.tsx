"use client";

import { motion } from "motion/react";
import { ColumnIcon } from "@/components/kanban/ColumnIcon";
import { previewColumns, priorityMeta } from "@/data/kanban";
import {
  MOTION_EASE,
  MOTION_SPRING,
} from "@/components/motion/MotionProvider";

export function AuthPreview({ mode }: { mode: "login" | "register" }) {
  return (
    <div className="[perspective:1200px]">
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 36, scale: 0.92, rotateX: 9 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: mode === "register" ? 1.01 : 1,
          rotateX: 0,
        }}
        transition={{ duration: 0.55, ease: MOTION_EASE }}
        className="w-full max-w-2xl select-none rounded-md border-[1.5px] border-foreground/20 bg-background brutal-shadow-md"
      >
        <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-border px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
              Papan Tugas
            </span>
            <span className="text-border">/</span>
            <div className="flex items-center gap-2">
              <div className="flex h-2 w-20 overflow-hidden rounded-[2px] border border-border bg-muted">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "40%" }}
                  transition={{ duration: 0.6, delay: 0.35, ease: MOTION_EASE }}
                  className="h-full bg-emerald-500"
                />
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "20%" }}
                  transition={{ duration: 0.6, delay: 0.45, ease: MOTION_EASE }}
                  className="h-full bg-primary"
                />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                2/5 · 40%
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-sm border border-border bg-muted/50 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground xl:inline-flex">
              Fokus
            </span>
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...MOTION_SPRING, delay: 0.25 }}
              className="rounded-sm border border-foreground/80 bg-primary px-2.5 py-1 font-mono text-[11px] font-medium text-primary-foreground brutal-shadow"
            >
              + Tambah Task
            </motion.span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4">
          {previewColumns.map((column, colIndex) => (
            <motion.div
              key={column.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...MOTION_SPRING,
                delay: 0.14 + colIndex * 0.08,
              }}
              className="flex flex-col gap-2.5 rounded-md border-[1.5px] border-border bg-muted/45 p-3"
            >
              <div className="flex items-center justify-between px-0.5">
                <div className="flex items-center gap-1.5">
                  <ColumnIcon status={column.id} />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground/90">
                    {column.title}
                  </span>
                </div>
                <span className="rounded-sm border border-foreground/15 bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground/80 tabular-nums">
                  {column.id === "in-progress"
                    ? `${column.tasks.length}/3`
                    : column.tasks.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {column.tasks.map((task, cardIndex) => {
                  const priority = priorityMeta[task.priority];
                  const isHighlight =
                    column.id === "in-progress" && cardIndex === 0;
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        ...MOTION_SPRING,
                        delay: 0.22 + colIndex * 0.09 + cardIndex * 0.07,
                      }}
                      whileHover={{
                        y: -3,
                        x: -1,
                        transition: MOTION_SPRING,
                      }}
                      className={`cursor-default rounded-sm border-[1.5px] bg-card p-3 brutal-shadow transition-colors hover:border-foreground/35 ${
                        isHighlight
                          ? "border-primary/45 border-l-4 border-l-primary"
                          : task.priority === "high"
                            ? "border-border border-l-4 border-l-rose-500"
                            : "border-border"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
                          {task.id}
                        </span>
                        {isHighlight ? (
                          <span className="rounded-[2px] border border-primary/40 bg-primary/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-primary">
                            Urgent
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] text-muted-foreground/80 tabular-nums">
                            {task.date}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs font-medium leading-snug text-foreground">
                        {task.title}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`}
                          />
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {priority.label}
                          </span>
                        </span>
                        <span className="flex h-4.5 w-4.5 items-center justify-center rounded-[2px] border border-border bg-muted font-mono text-[9px] font-bold text-foreground/80">
                          {colIndex === 0 ? "SH" : colIndex === 1 ? "AN" : "CA"}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4, ease: MOTION_EASE }}
        className="mt-4 text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
      >
        4 kolom · batas WIP · fokus hari ini · mode offline
      </motion.p>
    </div>
  );
}
