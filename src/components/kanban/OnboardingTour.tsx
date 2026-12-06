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
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";

export const TOUR_STORAGE_KEY = "next-kanban-tour-seen";

export function getTourStorageKey(userId?: string) {
  return userId ? `${TOUR_STORAGE_KEY}:${userId}` : TOUR_STORAGE_KEY;
}

interface TourStep {
  target: string;
  title: string;
  description: string;
  tip: string;
  icon: ReactNode;
}

const tourSteps: TourStep[] = [
  {
    target: "progress-bar",
    title: "1. Progress Bar Tugas",
    description:
      "Menampilkan rasio tugas yang sudah selesai (hijau) dan yang sedang dikerjakan (terracotta).",
    tip: "Angka diperbarui otomatis setiap kali kartu dipindahkan antar kolom.",
    icon: <BarChart2 className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "search-box",
    title: "2. Pencarian Cepat",
    description:
      "Cari kartu berdasarkan judul, deskripsi, atau nama penanggung jawab.",
    tip: "Pintasan keyboard: tekan / untuk langsung mengetik, dan Esc untuk mengosongkan.",
    icon: <Search className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "priority-filter",
    title: "3. Filter Prioritas",
    description:
      "Saring kartu berdasarkan tingkat urgensi: Tinggi, Sedang, atau Rendah.",
    tip: "Kartu berprioritas Tinggi ditandai garis merah tipis di sisi kirinya.",
    icon: <Filter className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "focus-filter",
    title: "4. Fokus Hari Ini",
    description:
      "Filter 1-klik untuk menyembunyikan tugas santai atau yang sudah selesai.",
    tip: "Hanya menampilkan tugas Prioritas Tinggi, Kartu Inovasi, atau tenggat hari ini/terlambat.",
    icon: <Crosshair className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "export-menu",
    title: "5. Ekspor & Ringkasan",
    description:
      "Salin ringkasan progres ke clipboard, unduh laporan PDF, atau ekspor Excel (.xlsx).",
    tip: "Praktis untuk laporan standup tim maupun lampiran tugas.",
    icon: <Download className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "new-task",
    title: "6. Tambah Task Baru",
    description:
      "Klik di sini atau tekan N di keyboard untuk membuat kartu baru.",
    tip: "Lengkapi Penanggung Jawab, Tenggat (tanggal & jam), dan opsi Kartu Inovasi Utama.",
    icon: <Plus className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "col-backlog",
    title: "7. Kolom Backlog",
    description:
      "Tempat menampung semua ide fitur, catatan, dan rencana tugas yang belum dijadwalkan.",
    tip: "Pindahkan ke To Do saat tugas sudah siap dikerjakan pada periode ini.",
    icon: <Layers className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "col-todo",
    title: "8. Kolom To Do",
    description:
      "Daftar tugas prioritas yang sudah siap dikerjakan dalam waktu dekat.",
    tip: "Seret kartu ke In Progress saat kamu mulai mengerjakannya.",
    icon: <Circle className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "col-in-progress",
    title: "9. Kolom In Progress (WIP Limit)",
    description:
      "Tugas yang sedang dikerjakan saat ini. Dibatasi maksimal 3 tugas (WIP Limit).",
    tip: "Jika muncul 3/3 (WIP penuh), selesaikan dulu tugas aktif sebelum menarik yang baru.",
    icon: <CircleDot className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "col-done",
    title: "10. Kolom Done",
    description:
      "Semua tugas yang sudah selesai dikerjakan dan otomatis menambah persentase progres.",
    tip: "Kartu di kolom ini tidak lagi ditandai terlambat meski melewati tenggat.",
    icon: <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "theme-toggle",
    title: "11. Mode Terang & Gelap",
    description:
      "Ganti tampilan antara mode terang dan mode gelap sesuai kenyamanan matamu.",
    tip: "Preferensi tema tersimpan otomatis di browser.",
    icon: <Moon className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
  {
    target: "profile-btn",
    title: "12. Profil Akun & Keluar",
    description:
      "Klik namamu untuk melihat info akun (nama, email, tanggal bergabung) atau keluar.",
    tip: "Gunakan ikon tanda tanya (?) di sebelahnya kapan saja untuk mengulang tur ini.",
    icon: <User className="h-4 w-4 text-primary" strokeWidth={1.5} />,
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingTourProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName?: string;
  userId?: string;
}

export function OnboardingTour({
  open,
  onOpenChange,
  userName,
  userId,
}: OnboardingTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);

  const isWelcome = stepIndex === 0;
  const currentStep = !isWelcome ? tourSteps[stepIndex - 1] : null;
  const isLast = stepIndex === tourSteps.length;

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
                    {currentStep.icon}
                  </span>
                  <h3 className="text-sm font-medium text-foreground">
                    {currentStep.title}
                  </h3>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {stepIndex}/{tourSteps.length}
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
