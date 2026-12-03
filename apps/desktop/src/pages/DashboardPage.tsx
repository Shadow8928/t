import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { db } from "../lib/db";
import { getActiveTimer } from "../lib/timers";

export function DashboardPage() {
  const tasks = useLiveQuery(() => db.tasks.filter((t) => !t.deletedAt).toArray(), []) ?? [];
  const pending = tasks.filter((t) => t.status === "pending" || t.status === "in_progress");
  const doneToday = tasks.filter((t) => {
    if (t.status !== "completed" || !t.completedAt) return false;
    return t.completedAt.slice(0, 10) === new Date().toISOString().slice(0, 10);
  });
  const timer = useLiveQuery(() => getActiveTimer(), []);
  const queued = useLiveQuery(() => db.pendingOps.count(), []) ?? 0;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Today" description="Focus on what matters next." />

      <section>
        <h2 className="section-label">Open tasks</h2>
        <ul className="mt-3">
          {pending.slice(0, 8).map((t) => (
            <li key={t.id} className="list-row">
              <span className="text-[0.95rem]">{t.title}</span>
              <span className="text-[0.7rem] uppercase tracking-wider text-text-tertiary">
                {t.priority}
              </span>
            </li>
          ))}
          {!pending.length && (
            <li className="py-6 text-text-secondary">
              Nothing open.{" "}
              <Link className="text-accent transition-colors hover:text-accent-strong" to="/tasks">
                Add a task
              </Link>
            </li>
          )}
        </ul>
      </section>

      <section className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-text-secondary">
        <p>
          Completed today{" "}
          <span className="font-medium text-text-primary">{doneToday.length}</span>
        </p>
        <p>
          Timer{" "}
          <span className="font-medium text-text-primary">{timer ? timer.state : "idle"}</span>
          {queued > 0 ? (
            <span className="text-text-tertiary"> · {queued} sync ops queued</span>
          ) : null}
        </p>
      </section>
    </div>
  );
}
