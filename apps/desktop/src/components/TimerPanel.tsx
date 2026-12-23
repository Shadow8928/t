import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { formatDuration } from "@system/domain";
import {
  cancelActiveTimer,
  getActiveTimer,
  liveRemaining,
  pauseActiveTimer,
  resumeActiveTimer,
  startLocalTimer,
} from "../lib/timers";
import { notifyIfAllowed } from "../lib/notifications";

export function TimerPanel() {
  const timer = useLiveQuery(() => getActiveTimer(), []);
  const [now, setNow] = useState(() => Date.now());
  const [minutes, setMinutes] = useState(25);
  const [conflict, setConflict] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timer || timer.state !== "running") return;
    const rem = liveRemaining(timer, new Date(now));
    if (rem <= 0) {
      void notifyIfAllowed("Timer complete", "Your focus block finished.");
    }
  }, [timer, now]);

  const remaining = timer ? liveRemaining(timer, new Date(now)) : 0;
  const idle = !timer || timer.state === "completed" || timer.state === "cancelled";

  return (
    <aside
      className="flex shrink-0 flex-col border-l border-border-subtle bg-surface/80 px-5 py-7 backdrop-blur-md"
      style={{ width: "var(--timer-panel-width)" }}
    >
      <h2 className="section-label">Timer</h2>

      <div
        className={[
          "mt-8 rounded-lg px-3 py-10 text-center",
          timer?.state === "running" ? "bg-accent-muted animate-timer-live" : "bg-transparent",
        ].join(" ")}
      >
        <div className="font-mono text-5xl font-medium tabular-nums tracking-tight text-text-primary">
          {timer ? formatDuration(remaining) : "0:00"}
        </div>
        <p className="mt-3 text-xs tracking-wide text-text-tertiary">
          {timer
            ? timer.provisional
              ? `${timer.state} · provisional offline`
              : timer.state
            : "No active timer"}
        </p>
      </div>

      {conflict && (
        <p className="mt-4 text-sm leading-relaxed text-warning">
          Another timer is already active. Pause or cancel it first.
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-8">
        {idle ? (
          <>
            <label className="text-xs text-text-secondary">
              Minutes
              <input
                type="number"
                min={1}
                max={180}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="field mt-1.5"
              />
            </label>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={async () => {
                const res = await startLocalTimer({ durationMs: minutes * 60_000 });
                setConflict(Boolean(res.conflict));
              }}
            >
              Start
            </button>
          </>
        ) : (
          <div className="flex gap-2">
            {timer.state === "running" ? (
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => void pauseActiveTimer()}
              >
                Pause
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary flex-1"
                onClick={() => void resumeActiveTimer()}
              >
                Resume
              </button>
            )}
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => void cancelActiveTimer()}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
