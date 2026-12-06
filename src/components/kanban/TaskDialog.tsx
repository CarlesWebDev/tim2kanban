"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  taskSchema,
  type TaskFormValues,
} from "@/app/lib/validations/task";
import type { CreateTaskPayload, Task, TaskStatus } from "@/types/kanban";
import { AlertType } from "./Alert";

export interface TaskSubmitResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTask?: Task | null;
  defaultStatus?: TaskStatus;
  onSubmit: (payload: CreateTaskPayload) => Promise<TaskSubmitResult>;
  onOpenAlert: (open: boolean) => void;
  onEditAlertType: (alertType: AlertType) => void;
}

export function TaskDialog({
  open,
  onOpenChange,
  initialTask,
  defaultStatus = "todo",
  onSubmit,
  onOpenAlert,
  onEditAlertType,
}: TaskDialogProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialTask?.title ?? "",
      description: initialTask?.description ?? "",
      status: initialTask?.status ?? defaultStatus,
      priority: initialTask?.priority ?? "medium",
      assignee: initialTask?.assignee ?? "",
      dueDate: initialTask?.dueDate
        ? initialTask.dueDate.includes("T")
          ? initialTask.dueDate
          : `${initialTask.dueDate}T09:00`
        : "",
      isInnovation: initialTask?.isInnovation ?? false,
    },
  });

  const handleValidSubmit = async (values: TaskFormValues) => {
    setFormError(null);

    const result = await onSubmit({
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      assignee: values.assignee,
      dueDate: values.dueDate ? values.dueDate : null,
      isInnovation: values.isInnovation,
    });

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof TaskFormValues, { message });
        }
      } else {
        setFormError(result.error ?? "Gagal menyimpan task");
      }
      return;
    }

    onOpenChange(false);
    onEditAlertType(initialTask ? "update" : "add");
    onOpenAlert(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 border-border/80 sm:max-w-[440px]">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base font-medium tracking-tight">
            {initialTask ? "Edit Task" : "Task Baru"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {initialTask
              ? "Perbarui detail tugas di papan."
              : "Tambahkan tugas baru ke kolom yang dipilih."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleValidSubmit)}
            noValidate
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium text-foreground/80">
                    Judul
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Contoh: Perbaiki endpoint PATCH /api/tasks"
                      className="h-9 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-xs font-medium text-foreground/80">
                    Deskripsi
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Catatan singkat atau konteks tugas"
                      className="h-9 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-xs font-medium text-foreground/80">
                      Status
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-9 w-full text-xs">
                          <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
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
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-xs font-medium text-foreground/80">
                      Prioritas
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-9 w-full text-xs">
                          <SelectValue placeholder="Pilih prioritas" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low" className="text-xs">
                          Rendah
                        </SelectItem>
                        <SelectItem value="medium" className="text-xs">
                          Sedang
                        </SelectItem>
                        <SelectItem value="high" className="text-xs">
                          Tinggi
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="assignee"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-xs font-medium text-foreground/80">
                      Penanggung Jawab
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nama anggota"
                        className="h-9 text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-xs font-medium text-foreground/80">
                      Tenggat (Tanggal &amp; Jam)
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        className="h-9 text-xs"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isInnovation"
              render={({ field }) => (
                <FormItem>
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5 text-xs transition-colors hover:bg-muted/50">
                    <div>
                      <p className="font-medium text-foreground">
                        Kartu Inovasi Utama
                      </p>
                      <p className="text-muted-foreground">
                       Sorot kartu ini sebagai tugas inovasi utama
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                  </label>
                </FormItem>
              )}
            />

            <AnimatePresence>
              {formError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: MOTION_EASE }}
                  className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                >
                  {formError}
                </motion.p>
              )}
            </AnimatePresence>

            <DialogFooter className="border-t border-border/60 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting
                  ? "Menyimpan..."
                  : initialTask
                    ? "Simpan Perubahan"
                    : "Buat Task"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}