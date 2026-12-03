"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MOTION_EASE } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";

type Theme = "light" | "dark";

function subscribe(callback: () => void) {
  window.addEventListener("theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === "dark";

  const handleToggle = () => {
    const next: Theme = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage errors in restricted environments.
    }
    window.dispatchEvent(new Event("theme-change"));
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-foreground"
      onClick={handleToggle}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={isDark ? "Mode terang" : "Mode gelap"}
    >
      {isDark ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: -15, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 15, scale: 0.9 }}
            transition={{ duration: 0.15, ease: MOTION_EASE }}
            className="inline-flex"
          >
            <Sun className="h-4 w-4" strokeWidth={1.5} />
          </motion.span>
        </AnimatePresence>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: -15, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 15, scale: 0.9 }}
            transition={{ duration: 0.15, ease: MOTION_EASE }}
            className="inline-flex"
          >
            <Moon className="h-4 w-4" strokeWidth={1.5} />
          </motion.span>
        </AnimatePresence>
      )}
    </Button>
  );
}
