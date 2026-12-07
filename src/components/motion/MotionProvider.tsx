"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.9,
};

export const MOTION_SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 540,
  damping: 34,
  mass: 0.75,
};

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.22, ease: MOTION_EASE }}
    >
      {children}
    </MotionConfig>
  );
}
