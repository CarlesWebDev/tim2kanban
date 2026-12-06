export type TaskStatus = "backlog" | "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type AlertType =
  | "none"
  | "add"
  | "update"
  | "delete"
  | "move"
  | "archive"
  | "restore"
  | "failed";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate?: string | null;
  isInnovation: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate?: string | null;
  isInnovation: boolean;
}

export type Column = {
  id: TaskStatus;
  title: string;
};

export interface TaskSubmitResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onToggleInnovation?: (task: Task) => void;
  onArchive?: (id: string) => void;
  onDragStart?: (id: string) => void;
  onDragEnd?: () => void;
}

export interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTask?: Task | null;
  defaultStatus?: TaskStatus;
  onSubmit: (payload: CreateTaskPayload) => Promise<TaskSubmitResult>;
  onOpenAlert: (open: boolean) => void;
  onEditAlertType: (alertType: AlertType) => void;
}

export interface DeleteTaskDialogProps {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => Promise<void>;
  onOpenAlert: (open: boolean) => void;
  onEditAlertType: (alertType: AlertType) => void;
}

export interface AlertProps {
  alertType: AlertType;
  onEditAlertType: (open: AlertType) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface TourStepMeta {
  target: string;
  title: string;
  description: string;
  tip: string;
}

export interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface OnboardingTourProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName?: string;
  userId?: string;
}

export interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: {
    name: string;
    email: string;
    createdAt?: Date | string | null;
  };
  onLogout: () => Promise<void>;
}

export interface PreviewTask {
  id: string;
  date: string;
  title: string;
  priority: TaskPriority;
}

export interface PreviewColumn {
  id: "todo" | "in-progress" | "done";
  title: string;
  tasks: PreviewTask[];
}

export interface HistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  archivedTasks: Task[];
  onRestore: (id: string) => Promise<void>;
  onDelete: (id: string) => void;
}
