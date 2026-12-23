import { Link } from "react-router-dom";
import { SYSTEM_APPS } from "../lib/apps";

export function AppsHomePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-tight text-text-primary sm:text-3xl">
          Apps
        </h1>
        <p className="mt-1.5 max-w-xl text-[0.9375rem] leading-relaxed text-text-secondary">
          Your local workspace. Everything here stays on this device unless you opt into sync.
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {SYSTEM_APPS.map((app) => (
          <li key={app.id}>
            <Link
              to={app.to}
              className="group flex h-full flex-col gap-3 rounded-lg border border-border-subtle bg-surface/40 px-4 py-5 transition-colors duration-150 hover:border-border hover:bg-surface-elevated/80"
            >
              <span
                className="grid h-11 w-11 place-items-center rounded-md text-sm font-semibold text-background"
                style={{ background: app.accent }}
                aria-hidden
              >
                {app.name.slice(0, 1)}
              </span>
              <span>
                <span className="block text-[0.95rem] font-medium text-text-primary group-hover:text-accent">
                  {app.name}
                </span>
                <span className="mt-0.5 block text-xs text-text-tertiary">{app.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-xs leading-relaxed text-text-tertiary">
        Privacy-first: no analytics, no telemetry, no third-party trackers in System.
      </p>
    </div>
  );
}
