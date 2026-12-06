"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  BarChart2,
  CheckCircle2,
  CheckSquare,
  Circle,
  CircleDot,
  Crosshair,
  Download,
  Filter,
  Layers,
  Moon,
  Plus,
  Search,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { tourStepsMeta } from "@/data/kanban";
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";
import type { OnboardingTourProps, TargetRect } from "@/types/kanban";

export const TOUR_STORAGE_KEY = "next-kanban-tour-seen";

export function getTourStorageKey(userId?: string) {
  return userId ? `${TOUR_STORAGE_KEY}:${userId}` : TOUR_STORAGE_KEY;
}

const tourIcons: Record<string, ReactNode> = {
  "progress-bar": <BarChart2 className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "search-box": <Search className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "priority-filter": <Filter className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "focus-filter": <Crosshair className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "export-menu": <Download className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "new-task": <Plus className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "col-backlog": <Layers className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "col-todo": <Circle className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "col-in-progress": <CircleDot className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "col-done": <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "theme-toggle": <Moon className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  "profile-btn": <User className="h-4 w-4 text-primary" strokeWidth={1.5} />,
};

export function OnboardingTour({
  open,
  onOpenChange,
  userName,
  userId,
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);

  const isWelcome = stepIndex === 0;
  const currentStep = !isWelcome ? tourStepsMeta[stepIndex - 1] : null;
  const isLast = stepIndex === tourStepsMeta.length;

  const markSeenAndClose = useCallback(() => {
    try {
      localStorage.setItem(getTourStorageKey(userId), "1");
    } catch {
      // Ignore storage errors in restricted environments.
    }
    setStepIndex(0);
    setTargetRect(null);
    onOpenChange(false);
  }, [onOpenChange, userId]);

  const measureTarget = useCallback(() => {
    if (!open || isWelcome || !currentStep) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector<HTMLElement>(
      `[data-tour="${currentStep.target}"]`,
    );
    if (!el) {
      setTargetRect(null);
      return;
    }
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    const rect = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(8, rect.top - pad),
      left: Math.max(8, rect.left - pad),
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    });
  }, [open, isWelcome, currentStep]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(measureTarget);
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [open, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") markSeenAndClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, markSeenAndClose]);

  if (!open) return null;

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1024;
  const cardWidth = Math.min(336, Math.max(260, viewportWidth - 32));
  let popoverTop = 120;
  let popoverLeft = 16;

  if (targetRect && typeof window !== "undefined") {
    const isTallColumn = targetRect.height > 260;
    if (isTallColumn) {
      const canPlaceRight =
        targetRect.left + targetRect.width + 16 + cardWidth <=
        window.innerWidth - 16;
      const canPlaceLeft = targetRect.left - cardWidth - 16 >= 16;

      if (canPlaceRight || canPlaceLeft) {
        popoverTop = Math.min(
          Math.max(24, targetRect.top + 48),
          Math.max(24, window.innerHeight - 240),
        );
        popoverLeft = canPlaceRight
          ? targetRect.left + targetRect.width + 16
          : targetRect.left - cardWidth - 16;
      } else {
        popoverTop = Math.max(16, window.innerHeight - 230);
        popoverLeft = Math.max(16, (window.innerWidth - cardWidth) / 2);
      }
    } else {
      const spaceBelow =
        window.innerHeight - (targetRect.top + targetRect.height);
      popoverTop =
        spaceBelow >= 230
          ? targetRect.top + targetRect.height + 12
          : Math.max(16, targetRect.top - 220);
      popoverLeft = Math.min(
        Math.max(16, targetRect.left),
        Math.max(16, window.innerWidth - cardWidth - 16),
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan penggunaan Next Kanban"
    >
      {isWelcome || !targetRect ? (
        <div
          className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
          onClick={markSeenAndClose}
        />
      ) : (
        <>
          <div
            className="fixed inset-0"
            onClick={markSeenAndClose}
            aria-hidden="true"
          />
          <motion.div
            initial={false}
            animate={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
            }}
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="pointer-events-none fixed rounded-xl border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.58)]"
          />
        </>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {isWelcome ? (
          <motion.div
            key="welcome-card"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40">
                <CheckSquare className="h-5 w-5 text-primary" strokeWidth={1.5} />
              </div>
              <div>
                <span className="font-mono text-xs font-medium text-primary">
                  Sambutan
                </span>
                <h2 className="text-base font-medium tracking-tight text-foreground">
                  Selamat datang{userName ? `, ${userName}` : ""}
                </h2>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Papan tugas kamu siap dipakai. Ikuti tur singkat ini untuk mengenal
              seluruh bagian papan dari toolbar, kolom Backlog hingga Done,
              sampai profil akun atau lewati jika sudah terbiasa.
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={markSeenAndClose}
              >
                Lewati
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setStepIndex(1)}
              >
                Mulai Tur
              </Button>
            </div>
          </motion.div>
        ) : (
          currentStep && (
            <motion.div
              key={`step-${stepIndex}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{
                opacity: 1,
                y: 0,
                top: popoverTop,
                left: popoverLeft,
              }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              style={{ width: cardWidth }}
              className="fixed rounded-xl border border-border bg-card p-4 text-card-foreground shadow-xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-muted/40">
                    {tourIcons[currentStep.target]}
                  </span>
                  <h3 className="text-sm font-medium text-foreground">
                    {currentStep.title}
                  </h3>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {stepIndex}/{tourStepsMeta.length}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-foreground/90">
                {currentStep.description}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {currentStep.tip}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-muted-foreground"
                  onClick={markSeenAndClose}
                >
                  Lewati
                </Button>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setStepIndex((prev) => prev - 1)}
                  >
                    Kembali
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    onClick={() => {
                      if (isLast) {
                        markSeenAndClose();
                      } else {
                        setStepIndex((prev) => prev + 1);
                      }
                    }}
                  >
                    {isLast ? "Selesai" : "Lanjut"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
