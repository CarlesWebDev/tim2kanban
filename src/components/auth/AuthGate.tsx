"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, HelpCircle, User, WifiOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { signIn, signOut, signUp, useSession } from "@/app/lib/auth-client";
import { useOnlineStatus } from "@/app/lib/useOnlineStatus";
import {
  loginSchema,
  registerSchema,
  type AuthFormValues,
} from "@/app/lib/validations/auth";
import { AuthPreview } from "@/components/auth/AuthPreview";
import { ProfileDialog } from "@/components/auth/ProfileDialog";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import {
  getTourStorageKey,
  OnboardingTour,
} from "@/components/kanban/OnboardingTour";
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useKanbanStore } from "@/store/useKanbanStore";

type CachedUser = {
  id: string;
  name: string;
  email: string;
  createdAt?: Date | string | null;
};

const LAST_USER_KEY = "next-kanban-last-user";

let cachedUserRaw: string | null = null;
let cachedUserParsed: CachedUser | null = null;

function subscribeCachedUser(callback: () => void) {
  window.addEventListener("last-user-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("last-user-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getCachedUserSnapshot(): CachedUser | null {
  try {
    const raw = localStorage.getItem(LAST_USER_KEY);
    if (raw === cachedUserRaw) return cachedUserParsed;
    cachedUserRaw = raw;
    cachedUserParsed = raw ? (JSON.parse(raw) as CachedUser) : null;
    return cachedUserParsed;
  } catch {
    return null;
  }
}

function getCachedUserServerSnapshot(): CachedUser | null {
  return null;
}

export function AuthGate() {
  const { data: session, isPending } = useSession();
  const isOnline = useOnlineStatus();
  const clearTasks = useKanbanStore((state) => state.clearTasks);
  const storedUser = useSyncExternalStore(
    subscribeCachedUser,
    getCachedUserSnapshot,
    getCachedUserServerSnapshot,
  );

  useEffect(() => {
    try {
      if (session?.user) {
        const next = JSON.stringify({
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          createdAt: session.user.createdAt,
        });
        if (localStorage.getItem(LAST_USER_KEY) !== next) {
          localStorage.setItem(LAST_USER_KEY, next);
          window.dispatchEvent(new Event("last-user-change"));
        }
      } else if (isOnline && !isPending && session === null) {
        if (localStorage.getItem(LAST_USER_KEY) !== null) {
          localStorage.removeItem(LAST_USER_KEY);
          window.dispatchEvent(new Event("last-user-change"));
        }
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [session, isOnline, isPending]);

  const activeUser = session?.user ?? (!isOnline ? storedUser : null);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean | null>(null);

  const isTourOpen =
    tourOpen !== null
      ? tourOpen
      : Boolean(
          activeUser &&
            typeof window !== "undefined" &&
            (() => {
              try {
                return (
                  localStorage.getItem(getTourStorageKey(activeUser.id)) !== "1"
                );
              } catch {
                return false;
              }
            })(),
        );

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(mode === "register" ? registerSchema : loginSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const resetForm = (nextMode: "login" | "register" = "login") => {
    setMode(nextMode);
    form.reset({ name: "", email: "", password: "" });
    form.clearErrors();
    setShowPassword(false);
    setError(null);
  };

  const handleValidSubmit = async (values: AuthFormValues) => {
    setError(null);

    try {
      if (mode === "register") {
        const res = await signUp.email({
          name: values.name?.trim() ?? "",
          email: values.email,
          password: values.password,
        });
        if (res.error) {
          setError(res.error.message ?? "Gagal mendaftar akun");
        } else {
          resetForm("login");
        }
      } else {
        const res = await signIn.email({
          email: values.email,
          password: values.password,
        });
        if (res.error) {
          setError(res.error.message ?? "Email atau password salah");
        } else {
          resetForm("login");
        }
      }
    } catch {
      setError("Terjadi kesalahan koneksi ke server");
    }
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    try {
      localStorage.removeItem(LAST_USER_KEY);
      window.dispatchEvent(new Event("last-user-change"));
    } catch {
      // Ignore storage errors.
    }
    await signOut();
    clearTasks();
    resetForm("login");
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isPending && !activeUser ? (
        <motion.div
          key="pending"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: MOTION_EASE }}
          className="mx-auto max-w-6xl space-y-6 p-6"
        >
          <Skeleton className="h-12 w-full rounded-lg" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 w-full rounded-xl" />
            ))}
          </div>
        </motion.div>
      ) : !activeUser ? (
        <motion.div
          key="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MOTION_EASE }}
          className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]"
        >
        <div className="flex flex-col justify-between px-6 py-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: MOTION_EASE }}
            className="flex items-center justify-between"
          >
            <span className="text-sm font-medium tracking-tight text-foreground">
              Next Kanban
            </span>
            <ThemeToggle />
          </motion.div>

          <div className="mx-auto my-auto w-full max-w-sm py-12">
            <div className="space-y-2">
              <div className="overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h1
                    key={mode}
                    initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -16, filter: "blur(4px)" }}
                    transition={{ duration: 0.25, ease: MOTION_EASE }}
                    className="text-2xl font-medium tracking-tight text-foreground"
                  >
                    {mode === "login" ? "Masuk ke papan tugas" : "Buat akun baru"}
                  </motion.h1>
                </AnimatePresence>
              </div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: MOTION_EASE }}
                className="text-sm text-muted-foreground"
              >
                Catat, prioritaskan, dan pantau progres tugas harianmu.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14, ease: MOTION_EASE }}
              role="tablist"
              aria-label="Mode autentikasi"
              className="mt-6 grid grid-cols-2 rounded-lg border border-border bg-muted/50 p-1"
            >
              {(["login", "register"] as const).map((tabMode) => {
                const isActive = mode === tabMode;
                return (
                  <button
                    key={tabMode}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => resetForm(tabMode)}
                    className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md bg-background shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {tabMode === "login" ? "Masuk" : "Daftar"}
                    </span>
                  </button>
                );
              })}
            </motion.div>

            <Form {...form}>
              <motion.form
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.2, ease: MOTION_EASE }}
                onSubmit={form.handleSubmit(handleValidSubmit)}
                noValidate
                className="mt-6 space-y-4"
              >
                <AnimatePresence initial={false}>
                  {mode === "register" && (
                    <motion.div
                      key="register-name"
                      initial={{ opacity: 0, y: -10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: MOTION_EASE }}
                    >
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel className="text-xs">Nama</FormLabel>
                            <FormControl>
                              <Input placeholder="Nama lengkap" {...field} />
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-xs">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="nama@email.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-xs">Password</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Minimal 8 karakter"
                            className="pr-9"
                            {...field}
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                          aria-label={
                            showPassword
                              ? "Sembunyikan password"
                              : "Tampilkan password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                          ) : (
                            <Eye className="h-4 w-4" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <AnimatePresence>
                  {error && (
                    <motion.p
                      key={error}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.35, ease: MOTION_EASE }}
                      className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.div whileTap={{ scale: 0.97 }}>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={form.formState.isSubmitting}
                  >
                    {form.formState.isSubmitting
                      ? "Memproses..."
                      : mode === "login"
                        ? "Masuk"
                        : "Daftar"}
                  </Button>
                </motion.div>
              </motion.form>
            </Form>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3, ease: MOTION_EASE }}
            className="text-xs text-muted-foreground"
          >
            Papan tugas pribadi, terpisah per akun.
          </motion.p>
        </div>

        <aside className="hidden flex-col items-center justify-center border-l border-border/60 bg-muted/35 p-10 lg:flex">
          <div className="w-full max-w-2xl space-y-4">
            <AuthPreview mode={mode} />
          </div>
        </aside>
        </motion.div>
      ) : (
        <motion.div
          key="board"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: MOTION_EASE }}
          className="flex min-h-screen flex-col xl:h-screen xl:overflow-hidden"
        >
          <header className="shrink-0 border-b border-border bg-background">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
              <span className="text-sm font-medium tracking-tight text-foreground">
                Next Kanban
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => setTourOpen(true)}
                  aria-label="Panduan penggunaan"
                  title="Cara pakai"
                >
                  <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
                </Button>
                <div data-tour="theme-toggle" className="inline-flex">
                  <ThemeToggle />
                </div>
                <motion.div
                  data-tour="profile-btn"
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-2 px-2 text-xs font-medium text-foreground hover:bg-muted"
                    onClick={() => setProfileOpen(true)}
                    aria-label="Buka profil akun"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground">
                      <User className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                    <span className="max-w-36 truncate">
                      {activeUser.name}
                    </span>
                  </Button>
                </motion.div>
              </div>
            </div>
          </header>

          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
                className="shrink-0 border-b border-amber-500/30 bg-amber-500/10"
              >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs text-amber-800 sm:px-6 dark:text-amber-300">
                  <div className="flex items-center gap-2">
                    <WifiOff className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>
                      Koneksi internet terputus. Data terakhir tetap
                      ditampilkan, perubahan belum dapat disimpan.
                    </span>
                  </div>
                  <span className="shrink-0 rounded border border-amber-500/30 px-1.5 py-0.5 font-mono text-[11px]">
                    Offline
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <KanbanBoard key={activeUser.id} />

          <ProfileDialog
            open={profileOpen}
            onOpenChange={setProfileOpen}
            user={activeUser}
            onLogout={handleLogout}
          />

          <OnboardingTour
            open={isTourOpen}
            onOpenChange={(open) => setTourOpen(open)}
            userName={activeUser.name}
            userId={activeUser.id}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}