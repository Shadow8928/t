import { useState, type FormEvent } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import type { Priority } from "@system/domain";
import { PageHeader } from "../components/PageHeader";
import { db } from "../lib/db";
import { createTask, softDeleteTask, updateTaskStatus } from "../lib/tasks";
import { startLocalTimer } from "../lib/timers";

export function TasksPage() {
  const tasks = useLiveQuery(() => db.tasks.filter((t) => !t.deletedAt).reverse().sortBy("updatedAt"), []) ?? [];
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [error, setError] = useState<string | null>(null);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createTask({ title, priority });
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Tasks" description="Capture work. Sync when online." />

      <form onSubmit={onCreate} className="flex flex-wrap gap-2">
        <input
          className="field min-w-[220px] flex-1"
          placeholder="New task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className="field w-auto"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      <ul className="mt-8">
        {tasks.map((t) => (
          <li key={t.id} className="list-row flex-wrap">
            <button
              type="button"
              className="text-accent transition-colors hover:text-accent-strong"
              title="Complete"
              onClick={() => void updateTaskStatus(t.id, t.status === "completed" ? "pending" : "completed")}
            >
              {t.status === "completed" ? "✓" : "○"}
            </button>
            <div className="min-w-0 flex-1">
              <div className={t.status === "completed" ? "text-text-secondary line-through" : ""}>
                {t.title}
              </div>
              <div className="mt-0.5 text-xs text-text-tertiary">
                {t.priority} · {t.status}
                {t.fixedTime ? " · fixed" : " · flexible"}
              </div>
            </div>
            {t.durationMinutes && t.status !== "completed" && (
              <button
                type="button"
                className="text-xs text-accent transition-colors hover:text-accent-strong"
                onClick={() =>
                  void startLocalTimer({
                    durationMs: t.durationMinutes! * 60_000,
                    taskId: t.id,
                  })
                }
              >
                Time
              </button>
            )}
            <button
              type="button"
              className="text-xs text-danger transition-opacity hover:opacity-80"
              onClick={() => void softDeleteTask(t.id)}
            >
              Delete
            </button>
          </li>
        ))}
        {!tasks.length && (
          <li className="py-6 text-text-secondary">No tasks yet. Add one above.</li>
        )}
      </ul>
    </div>
  );
}
