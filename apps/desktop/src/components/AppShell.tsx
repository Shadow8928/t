import { NavLink, Outlet } from "react-router-dom";
import { BrandMark } from "./BrandMark";
import { TimerPanel } from "./TimerPanel";
import { OfflineBadge } from "./OfflineBadge";

const nav = [
  { to: "/", label: "Apps", end: true },
  { to: "/today", label: "Today" },
  { to: "/tasks", label: "Tasks" },
  { to: "/schedule", label: "Schedule" },
  { to: "/routines", label: "Routines" },
  { to: "/history", label: "History" },
  { to: "/settings", label: "Settings" },
];

function todayLabel() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "America/Chicago",
  }).format(new Date());
}

export function AppShell() {
  return (
    <div className="flex h-full min-h-0">
      <aside
        className="flex shrink-0 flex-col border-r border-border-subtle bg-surface/70 backdrop-blur-md"
        style={{ width: "var(--nav-width)" }}
      >
        <div className="px-5 pb-3 pt-7">
          <BrandMark size={40} withWordmark />
          <p className="mt-3 text-[0.7rem] leading-relaxed tracking-wide text-text-tertiary">
            {todayLabel()}
          </p>
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-0.5 px-2.5" aria-label="Primary">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  "relative rounded-md px-3 py-2.5 text-[0.9rem] transition-colors duration-150 ease-out",
                  isActive
                    ? "bg-accent-muted text-text-primary"
                    : "text-text-secondary hover:bg-surface-elevated/70 hover:text-text-primary",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent"
                    />
                  )}
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle px-4 py-4">
          <OfflineBadge />
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-auto px-6 py-7 sm:px-8 animate-fade-up">
        <Outlet />
      </main>

      <TimerPanel />
    </div>
  );
}
