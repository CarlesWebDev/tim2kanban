"use client";

import { useState, type FormEvent } from "react";
import { signIn, signOut, signUp, useSession } from "@/app/lib/auth-client";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useKanbanStore } from "@/store/useKanbanStore";

export function AuthGate() {
  const { data: session, isPending } = useSession();
  const clearTasks = useKanbanStore((state) => state.clearTasks);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = (nextMode: "login" | "register" = "login") => {
    setMode(nextMode);
    setName("");
    setEmail("");
    setPassword("");
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === "register") {
        const res = await signUp.email({ name, email, password });
        if (res.error) {
          setError(res.error.message ?? "Gagal mendaftar akun");
        } else {
          resetForm("login");
        }
      } else {
        const res = await signIn.email({ email, password });
        if (res.error) {
          setError(res.error.message ?? "Email atau password salah");
        } else {
          resetForm("login");
        }
      }
    } catch {
      setError("Terjadi kesalahan koneksi ke server");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    clearTasks();
    resetForm("login");
  };

  if (isPending) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Skeleton className="h-12 w-full rounded-lg" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">
              {mode === "login" ? "Masuk ke Kanban" : "Daftar Akun Baru"}
            </CardTitle>
            <CardDescription className="text-xs">
              {mode === "login"
                ? "Login untuk melihat dan mengelola papan tugas milikmu."
                : "Buat akun baru untuk mulai mencatat tugas secara pribadi."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs">
                    Nama
                  </Label>
                  <Input
                    id="name"
                    required
                    placeholder="Nama lengkap"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk"
                    : "Daftar"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    resetForm(mode === "login" ? "register" : "login");
                  }}
                >
                  {mode === "login" ? "Daftar" : "Masuk"}
                </button>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <header className="border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="text-sm font-medium">
            Halo, <span className="font-semibold">{session.user.name}</span>
            <span className="ml-2 text-xs text-muted-foreground">
              ({session.user.email})
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>

      <KanbanBoard key={session.user.id} />
    </div>
  );
}