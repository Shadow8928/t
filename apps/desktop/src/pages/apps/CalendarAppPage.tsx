import { Link } from "react-router-dom";
import { PageHeader } from "../../components/PageHeader";

export function CalendarAppPage() {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Calendar"
        description="Local day view — opens your System schedule without third-party calendars."
      />
      <p className="text-lg text-text-primary">{today}</p>
      <p className="mt-3 text-sm text-text-secondary">
        Fixed-time and flexible items live in Schedule. Nothing is shared with Google, Apple, or other
        calendar providers unless you choose to sync later via your own Supabase project.
      </p>
      <Link to="/schedule" className="btn btn-primary mt-6 inline-flex">
        Open Schedule
      </Link>
    </div>
  );
}
