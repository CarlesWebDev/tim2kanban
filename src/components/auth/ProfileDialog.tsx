"use client";

import { Calendar, LogOut, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: {
    name: string;
    email: string;
    createdAt?: Date | string | null;
  };
  onLogout: () => Promise<void>;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatJoinedDate(value?: Date | string | null) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function ProfileDialog({
  open,
  onOpenChange,
  user,
  onLogout,
}: ProfileDialogProps) {
  const initials = getInitials(user.name);
  const joinedDate = formatJoinedDate(user.createdAt);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 border-border/80 sm:max-w-[400px]">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base font-medium tracking-tight">
            Profil Akun
          </DialogTitle>
          <DialogDescription className="text-xs">
            Informasi akun yang sedang aktif di papan ini.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-lg border border-border/70 bg-muted/30 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-sm font-medium text-foreground">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <dl className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-4 border-b border-border/50 pb-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" strokeWidth={1.5} />
              <span>Nama</span>
            </dt>
            <dd className="truncate font-medium text-foreground">{user.name}</dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-border/50 pb-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" strokeWidth={1.5} />
              <span>Email</span>
            </dt>
            <dd className="truncate font-medium text-foreground">
              {user.email}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
              <span>Bergabung</span>
            </dt>
            <dd className="font-medium text-foreground tabular-nums">
              {joinedDate}
            </dd>
          </div>
        </dl>

        <DialogFooter className="border-t border-border/60 pt-4 sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-destructive"
            onClick={() => void onLogout()}
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Keluar
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
