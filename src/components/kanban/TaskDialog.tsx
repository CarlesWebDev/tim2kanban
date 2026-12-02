"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
    },
  });

  const handleValidSubmit = async (values: TaskFormValues) => {
    setFormError(null);

    const result = await onSubmit({
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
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
          <DialogTitle className="text-base font-semibold tracking-tight">
            {initialTask ? "Edit Task" : "New Task"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {initialTask
              ? "Perbarui detail tugas dan sinkronkan ke board."
              : "Tambahkan item pekerjaan baru ke kolom yang dipilih."}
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
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-foreground/80">
                    Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Misal: Refactor endpoint PATCH /api/tasks"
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
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-foreground/80">
                    Description
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Catatan singkat atau konteks pekerjaan..."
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
                  <FormItem className="space-y-1.5">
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
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium text-foreground/80">
                      Priority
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
                          Low
                        </SelectItem>
                        <SelectItem value="medium" className="text-xs">
                          Medium
                        </SelectItem>
                        <SelectItem value="high" className="text-xs">
                          High
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>

            {formError && (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {formError}
              </p>
            )}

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