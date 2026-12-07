"use client";

import { useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { motion } from "motion/react";
import {
  MOTION_EASE,
  MOTION_SPRING,
  MOTION_SPRING_SNAPPY,
} from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";

export function OfflineOverlay() {
  const [checking, setChecking] = useState(false);

  const handleRetry = () => {
    setChecking(true);
    window.setTimeout(() => {
      if (navigator.onLine) {
        window.location.reload();
      } else {
        setChecking(false);
      }
    }, 550);
  };

  return (
    <motion.div
      role="alert"
      aria-live="assertive"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: MOTION_EASE }}
      className="bg-dot-grid fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 p-6 backdrop-blur-xs"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.96 }}
        transition={MOTION_SPRING}
        className="flex flex-col items-center text-center"
      >
        <motion.div
          animate={checking ? { scale: [1, 0.95, 1] } : { y: [0, -4, 0] }}
          transition={
            checking
              ? { duration: 0.35 }
              : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="relative flex h-28 w-28 items-center justify-center rounded-md border-2 border-foreground/85 bg-card brutal-shadow-md"
        >
          <WifiOff
            className="h-12 w-12 text-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-sm border-[1.5px] border-foreground/85 bg-primary font-mono text-[11px] font-bold text-primary-foreground brutal-shadow">
            !
          </span>
        </motion.div>

        <h2 className="mt-6 text-lg font-semibold tracking-tight text-foreground">
          Tidak ada koneksi internet
        </h2>
        <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">
          Periksa jaringan Wi-Fi atau data seluler kamu. Halaman akan pulih otomatis saat tersambung kembali.
        </p>

        <motion.div
          whileTap={{ scale: 0.97 }}
          transition={MOTION_SPRING_SNAPPY}
          className="mt-6"
        >
          <Button
            type="button"
            size="sm"
            onClick={handleRetry}
            disabled={checking}
            className="h-9 gap-2 rounded-sm border-[1.5px] border-foreground/85 px-4 text-xs font-medium brutal-shadow-primary brutal-press"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
              strokeWidth={1.75}
            />
            <span>{checking ? "Memeriksa..." : "Coba Lagi"}</span>
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
