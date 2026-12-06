import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { auth } from "@/app/lib/auth";
import { taskSchema, updateTaskSchema } from "@/app/lib/validations/task";

const app = new Hono().basePath("/api");

const getUser = async (headers: Headers) => {
  const session = await auth.api.getSession({ headers });
  return session?.user ?? null;
};

app.all("/auth/*", (c) => auth.handler(c.req.raw));

const routes = app
  .get("/tasks", async (c) => {
    const user = await getUser(c.req.raw.headers);
    if (!user) return c.json({ error: "Unauthorized" }, 401);

    const rows = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, user.id))
      .orderBy(desc(tasks.createdAt));

    return c.json(rows, 200);
  })
  .post(
    "/tasks",
    zValidator("json", taskSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          {
            error: "Validasi gagal",
            issues: result.error.issues,
          },
          400
        );
      }
    }),
    async (c) => {
      const user = await getUser(c.req.raw.headers);
      if (!user) return c.json({ error: "Unauthorized" }, 401);

      const data = c.req.valid("json");
      const [row] = await db
        .insert(tasks)
        .values({
          ...data,
          dueDate: data.dueDate ? data.dueDate : null,
          userId: user.id,
        })
        .returning();

      return c.json(row, 201);
    }
  )
  .patch(
    "/tasks/:id",
    zValidator("json", updateTaskSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          {
            error: "Validasi gagal",
            issues: result.error.issues,
          },
          400
        );
      }
    }),
    async (c) => {
      const user = await getUser(c.req.raw.headers);
      if (!user) return c.json({ error: "Unauthorized" }, 401);

      const id = c.req.param("id");
      const data = c.req.valid("json");

      const [row] = await db
        .update(tasks)
        .set({
          ...data,
          ...(data.dueDate !== undefined
            ? { dueDate: data.dueDate ? data.dueDate : null }
            : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(tasks.id, id), eq(tasks.userId, user.id)))
        .returning();

      if (!row) {
        return c.json({ error: "Task tidak ditemukan" }, 404);
      }

      return c.json(row, 200);
    }
  )
  .delete("/tasks/:id", async (c) => {
    const user = await getUser(c.req.raw.headers);
    if (!user) return c.json({ error: "Unauthorized" }, 401);

    const id = c.req.param("id");

    const [deleted] = await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, user.id)))
      .returning();

    if (!deleted) {
      return c.json({ error: "Task tidak ditemukan" }, 404);
    }

    return c.json({ success: true, task: deleted }, 200);
  })
  .post("/tasks/archive-done", async (c) => {
    const user = await getUser(c.req.raw.headers);
    if (!user) return c.json({ error: "Unauthorized" }, 401);

    const archived = await db
      .update(tasks)
      .set({ isArchived: true, updatedAt: new Date() })
      .where(
        and(
          eq(tasks.userId, user.id),
          eq(tasks.status, "done"),
          eq(tasks.isArchived, false),
        ),
      )
      .returning();

    return c.json({ count: archived.length }, 200);
  });

export { routes };
export type AppType = typeof routes;
export default app;