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
  status: z.enum(["todo", "in-progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
});

export const updateTaskSchema = taskSchema.partial();

export type TaskFormValues = z.infer<typeof taskSchema>;