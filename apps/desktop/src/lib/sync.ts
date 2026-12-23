import { db, newId, type LocalRoutine, type LocalTask, type LocalTimer, type PendingOp } from "./db";
import { supabase } from "./supabase";
import { reconcileWithServer } from "./timers";

export async function enqueueOp(
  partial: Omit<PendingOp, "id" | "clientOpId" | "createdAt" | "attempts"> & {
    clientOpId?: string;
  },
): Promise<void> {
  await db.pendingOps.add({
    clientOpId: partial.clientOpId ?? newId(),
    entityType: partial.entityType,
    entityId: partial.entityId,
    op: partial.op,
    payload: partial.payload,
    baseVersion: partial.baseVersion,
    createdAt: new Date().toISOString(),
    attempts: 0,
  });
}

async function currentUserId(): Promise<string | null> {
  if (!supabase) return null;
  return (await supabase.auth.getUser()).data.user?.id ?? null;
}

async function applyTaskOp(op: PendingOp): Promise<"ok" | "conflict"> {
  if (!supabase) return "conflict";
  if (op.op === "delete") {
    const { data, error } = await supabase
      .from("tasks")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", op.entityId)
      .eq("version", op.baseVersion ?? 0)
      .select("id");
    if (error) throw error;
    if (!data?.length) return "conflict";
    return "ok";
  }
  const userId = await currentUserId();
  if (!userId) return "conflict";
  const { error } = await supabase.from("tasks").upsert({ ...op.payload, user_id: userId });
  if (error) return "conflict";
  return "ok";
}

async function applyRoutineOp(op: PendingOp): Promise<"ok" | "conflict"> {
  if (!supabase) return "conflict";
  if (op.op === "delete") {
    const { error } = await supabase
      .from("routines")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", op.entityId);
    if (error) throw error;
    return "ok";
  }
  const payload = op.payload as Record<string, unknown>;
  const steps = (payload.steps as Array<Record<string, unknown>> | undefined) ?? [];
  const userId = await currentUserId();
  if (!userId) return "conflict";
  const { error } = await supabase.from("routines").upsert({
    id: payload.id,
    user_id: userId,
    name: payload.name,
    kind: payload.kind,
    version: payload.version,
    deleted_at: payload.deletedAt ?? null,
  });
  if (error) return "conflict";
  for (const step of steps) {
    await supabase.from("routine_steps").upsert({
      id: step.id,
      routine_id: payload.id,
      user_id: userId,
      title: step.title,
      duration_minutes: step.durationMinutes,
      sort_order: step.sortOrder,
    });
  }
  return "ok";
}

async function applyTimerOp(op: PendingOp): Promise<"ok" | "conflict"> {
  if (!supabase) return "conflict";
  const durationMs = Number((op.payload as { durationMs?: number }).durationMs ?? 0);
  if (op.op === "create" && durationMs > 0) {
    const { data, error } = await supabase.rpc("start_timer", {
      p_duration_ms: durationMs,
      p_task_id: (op.payload as { taskId?: string | null }).taskId ?? null,
      p_routine_step_id: (op.payload as { routineStepId?: string | null }).routineStepId ?? null,
    });
    if (error) throw error;
    if (data?.error === "timer_already_active") return "conflict";
    if (data?.ok && data.timer) {
      const row = data.timer;
      await db.timers.put({
        id: row.id,
        taskId: row.task_id,
        routineStepId: row.routine_step_id,
        state: row.state,
        startedAt: row.started_at,
        endsAt: row.ends_at,
        pausedAt: row.paused_at,
        remainingMsWhenPaused: row.remaining_ms_when_paused,
        provisional: false,
        updatedAt: row.updated_at,
        version: row.version,
      });
      if (op.entityId !== row.id) await db.timers.delete(op.entityId);
    }
    return "ok";
  }
  return "ok";
}

export async function flushPendingOps(): Promise<{ flushed: number; conflicts: number }> {
  if (!supabase) return { flushed: 0, conflicts: 0 };
  const ops = await db.pendingOps.orderBy("createdAt").toArray();
  if (!ops.length) return { flushed: 0, conflicts: 0 };

  let flushed = 0;
  let conflicts = 0;

  for (const op of ops) {
    try {
      let result: "ok" | "conflict" = "ok";
      if (op.entityType === "task") result = await applyTaskOp(op);
      else if (op.entityType === "routine") result = await applyRoutineOp(op);
      else if (op.entityType === "timer") result = await applyTimerOp(op);

      if (result === "conflict") {
        conflicts += 1;
        await db.pendingOps.update(op.id!, { attempts: op.attempts + 1 });
        continue;
      }
      if (op.id != null) await db.pendingOps.delete(op.id);
      flushed += 1;
    } catch {
      await db.pendingOps.update(op.id!, { attempts: op.attempts + 1 });
    }
  }

  const cursor = new Date().toISOString();
  await db.meta.put({ key: "syncCursor", value: cursor });
  return { flushed, conflicts };
}

function mapTask(row: Record<string, unknown>): LocalTask {
  return {
    id: String(row.id),
    title: String(row.title),
    notes: (row.notes as string | null) ?? null,
    priority: (row.priority as LocalTask["priority"]) ?? "normal",
    status: (row.status as LocalTask["status"]) ?? "pending",
    fixedTime: Boolean(row.fixed_time),
    scheduledAt: (row.scheduled_at as string | null) ?? null,
    durationMinutes: (row.duration_minutes as number | null) ?? null,
    recurrence: (row.recurrence as LocalTask["recurrence"]) ?? null,
    completedAt: (row.completed_at as string | null) ?? null,
    deletedAt: (row.deleted_at as string | null) ?? null,
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    version: Number(row.version ?? 1),
  };
}

export async function pullRemoteChanges(): Promise<{ tasks: number; routines: number }> {
  if (!supabase) return { tasks: 0, routines: 0 };
  const cursor = (await db.meta.get("syncCursor"))?.value ?? "1970-01-01T00:00:00.000Z";

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .gt("updated_at", cursor)
    .order("updated_at", { ascending: true })
    .limit(500);

  for (const row of tasks ?? []) {
    await db.tasks.put(mapTask(row as Record<string, unknown>));
  }

  const { data: routines } = await supabase
    .from("routines")
    .select("*, routine_steps(*)")
    .gt("updated_at", cursor)
    .limit(200);

  let routineCount = 0;
  for (const row of routines ?? []) {
    const r = row as Record<string, unknown> & { routine_steps?: Array<Record<string, unknown>> };
    const local: LocalRoutine = {
      id: String(r.id),
      name: String(r.name),
      kind: r.kind as LocalRoutine["kind"],
      steps: (r.routine_steps ?? []).map((s) => ({
        id: String(s.id),
        title: String(s.title),
        durationMinutes: Number(s.duration_minutes),
        sortOrder: Number(s.sort_order),
      })),
      deletedAt: (r.deleted_at as string | null) ?? null,
      updatedAt: String(r.updated_at ?? new Date().toISOString()),
      version: Number(r.version ?? 1),
    };
    await db.routines.put(local);
    routineCount += 1;
  }

  const { data: timers } = await supabase
    .from("timer_sessions")
    .select("*")
    .in("state", ["running", "paused"])
    .limit(1);

  if (timers?.[0]) {
    const row = timers[0] as Record<string, unknown>;
    const server: LocalTimer = {
      id: String(row.id),
      taskId: (row.task_id as string | null) ?? null,
      routineStepId: (row.routine_step_id as string | null) ?? null,
      state: row.state as LocalTimer["state"],
      startedAt: String(row.started_at),
      endsAt: String(row.ends_at),
      pausedAt: (row.paused_at as string | null) ?? null,
      remainingMsWhenPaused: (row.remaining_ms_when_paused as number | null) ?? null,
      provisional: false,
      updatedAt: String(row.updated_at ?? new Date().toISOString()),
      version: Number(row.version ?? 1),
    };
    await reconcileWithServer(server);
  }

  await db.meta.put({ key: "syncCursor", value: new Date().toISOString() });
  return { tasks: tasks?.length ?? 0, routines: routineCount };
}

export async function fullSync(): Promise<{ flushed: number; conflicts: number; pulled: number }> {
  const push = await flushPendingOps();
  const pull = await pullRemoteChanges();
  return { flushed: push.flushed, conflicts: push.conflicts, pulled: pull.tasks + pull.routines };
}

export function subscribeRealtime(): () => void {
  const client = supabase;
  if (!client) return () => {};
  const channel = client
    .channel("system-sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "tasks" },
      () => {
        void pullRemoteChanges();
      },
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "timer_sessions" },
      () => {
        void pullRemoteChanges();
      },
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "routines" },
      () => {
        void pullRemoteChanges();
      },
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export function subscribeOnlineFlush(): () => void {
  const onOnline = () => {
    void fullSync();
  };
  window.addEventListener("online", onOnline);
  const realtimeUnsub = subscribeRealtime();
  if (navigator.onLine) void fullSync();
  return () => {
    window.removeEventListener("online", onOnline);
    realtimeUnsub();
  };
}
