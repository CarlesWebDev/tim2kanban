import { z } from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul minimal 3 karakter")
    .max(100, "Judul maksimal 100 karakter"),
  description: z
    .string()
    .trim()
    .min(1, "Deskripsi tidak boleh kosong")
    .max(500, "Deskripsi maksimal 500 karakter"),
  status: z.enum(["backlog", "todo", "in-progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  assignee: z
    .string()
    .trim()
    .max(60, "Penanggung jawab maksimal 60 karakter"),
  dueDate: z
    .string()
    .trim()
    .regex(
      /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/,
      "Format tanggal dan jam tidak valid",
    )
    .or(z.literal(""))
    .optional()
    .nullable(),
  isInnovation: z.boolean(),
});

export const updateTaskSchema = taskSchema
  .extend({
    isArchived: z.boolean(),
  })
  .partial();

export type TaskFormValues = z.infer<typeof taskSchema>;