'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_EASE } from '@/components/motion/MotionProvider';
import { Button } from '../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import type { Task } from '../../types/kanban';
import { AlertType } from './Alert';

interface DeleteTaskDialogProps {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => Promise<void>;
  onOpenAlert: (open: boolean) => void;
  onEditAlertType: (alertType: AlertType) => void;
}

export function DeleteTaskDialog({
  task,
  onOpenChange,
  onConfirm,
  onOpenAlert,
  onEditAlertType,
}: DeleteTaskDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!task) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await onConfirm(task.id);
      onOpenChange(false);
      onEditAlertType("delete");
      onOpenAlert(true);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Gagal menghapus task"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!open) setDeleteError(null);
        onOpenChange(open);
      }}
    >
      <DialogContent className="gap-5 border-border/80 sm:max-w-[400px]">
        <DialogHeader className="space-y-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-destructive/20 bg-destructive/10 text-destructive">
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <DialogTitle className="text-base font-medium tracking-tight">
            Hapus Task
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            Task{' '}
            <span className="font-medium text-foreground">
              &ldquo;{task?.title}&rdquo;
            </span>{' '}
            akan dihapus permanen dari papan dan tidak dapat dikembalikan.
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence>
          {deleteError && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: MOTION_EASE }}
              className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              {deleteError}
            </motion.p>
          )}
        </AnimatePresence>

        <DialogFooter className="border-t border-border/60 pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => void handleConfirm()}
            disabled={isDeleting}
          >
            {isDeleting ? 'Menghapus...' : 'Hapus Task'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
