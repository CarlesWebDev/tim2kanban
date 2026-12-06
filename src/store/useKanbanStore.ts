import { create } from "zustand";
import { columns } from "@/data/kanban";
import { hc } from "hono/client";
import type { AppType } from "@/server";
import { Column, Task, TaskPriority, TaskStatus, TaskSubmitResult } from "@/types/kanban";

interface CreateTaskInput {
  title: string;
  description: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  dueDate?: string | null;
  isInnovation?: boolean;
}

interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  dueDate?: string | null;
  isInnovation?: boolean;
  isArchived?: boolean;
}

interface KanbanStore {
  tasks: Task[];
  columns: Column[];
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (input: CreateTaskInput) => Promise<TaskSubmitResult>;
  updateTask: (input: UpdateTaskInput) => Promise<TaskSubmitResult>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  archiveTask: (id: string) => Promise<void>;
  restoreTask: (id: string) => Promise<void>;
  archiveAllDone: () => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  clearTasks: () => void;
}

type TaskApiPayload = Omit<Task, "createdAt" | "updatedAt"> & {
  createdAt: string | Date;
  updatedAt: string | Date;
};

const client = hc<AppType>("/");

const normalizeTask = (raw: TaskApiPayload): Task => ({
  ...raw,
  createdAt: new Date(raw.createdAt),
  updatedAt: new Date(raw.updatedAt),
});

const parseErrorResponse = async (
  res: Response,
  fallback: string
): Promise<TaskSubmitResult> => {
  const errData = await res.json().catch(() => ({}));
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(errData?.issues)) {
    for (const issue of errData.issues) {
      const field = String(issue?.path?.[0] ?? "");
      if (field && !fieldErrors[field] && typeof issue?.message === "string") {
        fieldErrors[field] = issue.message;
      }
    }
  }

  return {
    ok: false,
    error:
      "error" in errData && typeof errData.error === "string"
        ? errData.error
        : fallback,
    fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
  };
};

const TASKS_CACHE_KEY = "next-kanban-tasks-cache";

const saveTasksCache = (items: Task[]) => {
  try {
    localStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors.
  }
};

const loadTasksCache = (): Task[] => {
  try {
    const raw = localStorage.getItem(TASKS_CACHE_KEY);
    if (!raw) return [];
    return (JSON.parse(raw) as TaskApiPayload[]).map(normalizeTask);
  } catch {
    return [];
  }
};

export const useKanbanStore = create<KanbanStore>((set, get) => ({
  tasks: [],
  columns,
  isLoading: false,
  error: null,

  clearTasks: () => {
    try {
      localStorage.removeItem(TASKS_CACHE_KEY);
    } catch {
      // Ignore storage errors.
    }
    set({ tasks: [], error: null, isLoading: false });
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await client.api.tasks.$get(
        {},
        { init: { cache: "no-store" } }
      );
      if (res.status === 401) {
        set({ tasks: [], isLoading: false, error: null });
        return;
      }
      if (!res.ok) throw new Error("Gagal mengambil data tasks");
      const data = await res.json();
      const normalized = data.map(normalizeTask);
      saveTasksCache(normalized);
      set({ tasks: normalized, isLoading: false });
    } catch (err) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        const cached = loadTasksCache();
        set({ tasks: cached, isLoading: false, error: null });
        return;
      }
      set({
        error: err instanceof Error ? err.message : "Terjadi kesalahan",
        isLoading: false,
      });
    }
  },

  addTask: async (input) => {
    set({ error: null });
    const res = await client.api.tasks.$post({
      json: {
        title: input.title,
        description: input.description,
        status: input.status ?? "todo",
        priority: input.priority ?? "medium",
        assignee: input.assignee ?? "",
        dueDate: input.dueDate ?? null,
        isInnovation: input.isInnovation ?? false,
      },
    });
    if (!res.ok) {
      return parseErrorResponse(res, "Gagal menambah task");
    }
    const created = normalizeTask(await res.json());
    set({ tasks: [created, ...get().tasks] });
    return { ok: true };
  },

  updateTask: async (input) => {
    set({ error: null });
    const { id, ...payload } = input;
    const res = await client.api.tasks[":id"].$patch({
      param: { id },
      json: payload,
    });
    if (!res.ok) {
      return parseErrorResponse(res, "Gagal mengupdate task");
    }
    const updated = normalizeTask(await res.json());
    set({
      tasks: get().tasks.map((t) => (t.id === updated.id ? updated : t)),
    });
    return { ok: true };
  },

  moveTask: async (id, status) => {
    const result = await get().updateTask({ id, status });
    if (!result.ok) {
      set({ error: result.error ?? "Gagal memindahkan task" });
    }
  },

  archiveTask: async (id) => {
    const result = await get().updateTask({ id, isArchived: true });
    if (!result.ok) {
      set({ error: result.error ?? "Gagal mengarsipkan task" });
    }
  },

  restoreTask: async (id) => {
    const result = await get().updateTask({ id, isArchived: false });
    if (!result.ok) {
      set({ error: result.error ?? "Gagal memulihkan task" });
    }
  },

  archiveAllDone: async () => {
    set({ error: null });
    const res = await client.api.tasks["archive-done"].$post();
    if (!res.ok) {
      const errResult = await parseErrorResponse(
        res,
        "Gagal mengarsipkan task selesai",
      );
      set({ error: errResult.error ?? "Gagal mengarsipkan task selesai" });
      return;
    }
    const now = new Date();
    set({
      tasks: get().tasks.map((t) =>
        t.status === "done" && !t.isArchived
          ? { ...t, isArchived: true, updatedAt: now }
          : t,
      ),
    });
  },

  deleteTask: async (id) => {
    set({ error: null });
    const res = await client.api.tasks[":id"].$delete({
      param: { id },
    });
    if (!res.ok) {
      const errResult = await parseErrorResponse(res, "Gagal menghapus task");
      throw new Error(errResult.error);
    }
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
  },
}));