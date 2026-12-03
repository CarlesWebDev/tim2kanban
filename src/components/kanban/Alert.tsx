import { useEffect } from "react";
import { AlertTriangleIcon, CheckCircle2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MOTION_EASE } from "@/components/motion/MotionProvider";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../../components/ui/alert";

export type AlertType = "none" | "add" | "update" | "delete" | "failed";

interface AlertProps {
  alertType: AlertType;
  onEditAlertType: (open: AlertType) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const alertCopy: Record<
  Exclude<AlertType, "none">,
  { title: string; description: string; isError?: boolean }
> = {
  add: {
    title: "Task ditambahkan",
    description: "Task baru sudah masuk ke papan.",
  },
  update: {
    title: "Task diperbarui",
    description: "Perubahan task sudah disimpan.",
  },
  delete: {
    title: "Task dihapus",
    description: "Task sudah dihapus dari papan.",
  },
  failed: {
    title: "Gagal memperbarui papan",
    description: "Terjadi kesalahan saat menyimpan perubahan. Silakan coba lagi.",
    isError: true,
  },
};

export function AlertDemo({
  alertType,
  onEditAlertType,
  open,
  onOpenChange,
}: AlertProps) {
  useEffect(() => {
    if (!open) return;

    const timeout = setTimeout(() => {
      onOpenChange(false);
      onEditAlertType("none");
    }, 5000);

    return () => clearTimeout(timeout);
  }, [open, onOpenChange, onEditAlertType]);

  const content = alertType !== "none" ? alertCopy[alertType] : null;

  return (
    <div className="pointer-events-none fixed top-6 left-1/2 z-50 w-full max-w-md -translate-x-1/2 px-4">
      <AnimatePresence>
        {open && content && (
          <motion.div
            key={alertType}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
          >
            <Alert
              variant={content.isError ? "destructive" : "default"}
              className={
                content.isError
                  ? "border-destructive/30 bg-card text-destructive shadow-sm"
                  : "border-border bg-card text-foreground shadow-sm"
              }
            >
              {content.isError ? (
                <AlertTriangleIcon className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <CheckCircle2Icon
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  strokeWidth={1.5}
                />
              )}
              <AlertTitle className="font-medium">{content.title}</AlertTitle>
              <AlertDescription className="text-xs text-muted-foreground">
                {content.description}
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

