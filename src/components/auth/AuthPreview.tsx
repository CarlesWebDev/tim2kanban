"use client";

import { motion } from "motion/react";
import { ColumnIcon } from "@/components/kanban/ColumnIcon";
import { previewColumns, priorityMeta } from "@/data/kanban";
import { MOTION_EASE } from "@/components/motion/MotionProvider";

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
        transition={{ duration: 0.65, ease: MOTION_EASE }}
        className="w-full max-w-2xl select-none rounded-2xl border border-border bg-background shadow-[0_16px_48px_rgba(0,0,0,0.08)] dark:shadow-none"
      >
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-foreground">
              Papan Tugas
            </span>
            <span className="text-border">/</span>
            <div className="flex items-center gap-2">
              <div className="flex h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "40%" }}
                  transition={{ duration: 0.65, delay: 0.4, ease: MOTION_EASE }}
                  className="h-full bg-emerald-500"
                />
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "20%" }}
                  transition={{ duration: 0.65, delay: 0.5, ease: MOTION_EASE }}
                  className="h-full bg-primary"
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                2/5 selesai
              </span>
            </div>
          </div>
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.3, ease: MOTION_EASE }}
            className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
          >
            + Tambah Task
          </motion.span>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4">
          {previewColumns.map((column, colIndex) => (
            <motion.div
              key={column.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.18 + colIndex * 0.09,
                ease: MOTION_EASE,
              }}
              className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/25 p-3"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <ColumnIcon status={column.id} />
                  <span className="text-xs font-medium text-foreground/90">
                    {column.title}
                  </span>
                </div>
                <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-secondary-foreground tabular-nums">
                  {column.tasks.length}
                </span>
              </div>

              <div className="space-y-2">
                {column.tasks.map((task, cardIndex) => {
                  const priority = priorityMeta[task.priority];
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 18, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.28 + colIndex * 0.1 + cardIndex * 0.08,
                        ease: MOTION_EASE,
                      }}
                      whileHover={{
                        y: -4,
                        scale: 1.02,
                        transition: { duration: 0.18, ease: MOTION_EASE },
                      }}
                      className={`cursor-default rounded-lg border border-border/70 bg-card p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-foreground/25 dark:shadow-none ${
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
                          className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`}
                        />
                        <span className="text-xs text-muted-foreground">
                          {priority.label}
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
    </div>
  );
}
