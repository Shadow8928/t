import { useLiveQuery } from "dexie-react-hooks";
import { PageHeader } from "../components/PageHeader";
import { db } from "../lib/db";

export function HistoryPage() {
  const completed =
    useLiveQuery(
      () =>
        db.tasks
          .filter((t) => t.status === "completed" && !t.deletedAt)
          .reverse()
          .sortBy("completedAt"),
      [],
    ) ?? [];
  const timers =
    useLiveQuery(() => db.timers.filter((t) => t.state === "completed" || t.state === "cancelled").toArray(), []) ??
    [];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="History"
        description="Completed work and timer sessions are preserved — including past recurrence dates."
      />

      <section>
        <h2 className="section-label">Completed tasks</h2>
        <ul className="mt-3">
          {completed.map((t) => (
            <li key={t.id} className="list-row text-sm">
              <span>{t.title}</span>
              <span className="font-mono text-xs text-text-tertiary">
                {t.completedAt?.slice(0, 16) ?? ""}
              </span>
            </li>
          ))}
          {!completed.length && (
            <li className="py-4 text-text-secondary">No completions yet.</li>
          )}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="section-label">Timer sessions</h2>
        <ul className="mt-3">
          {timers.map((t) => (
            <li key={t.id} className="list-row text-sm">
              <span>{t.state}</span>
              <span className="font-mono text-xs text-text-tertiary">{t.startedAt.slice(0, 16)}</span>
            </li>
          ))}
          {!timers.length && (
            <li className="py-4 text-text-secondary">No timer history yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
