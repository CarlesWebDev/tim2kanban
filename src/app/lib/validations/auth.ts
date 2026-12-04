import { z } from "zod";

export const loginSchema = z.object({
  name: z.string().optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(1, "Password wajib diisi")
    .min(8, "Password minimal 8 karakter"),
});

export const registerSchema = loginSchema.extend({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi")
    .min(2, "Nama minimal 2 karakter"),
});

export type AuthFormValues = z.infer<typeof loginSchema>;
